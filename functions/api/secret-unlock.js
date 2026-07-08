import {
    buildSessionCookie,
    clearSessionCookie,
    getClientIp,
    jsonResponse,
    methodNotAllowed,
    sha256Hex,
    signSession,
    verifySecretAnswers
} from "../_lib/utils.js";

const SESSION_COOKIE = "holyfox_secret_session";
const SESSION_MAX_AGE = 60 * 60;
const UNLOCK_TOTAL_KEY = "secret-unlocks:total";
const UNLOCK_KEY_PREFIX = "secret-unlock:";

function cleanVisitorName(value) {
    return String(value || "")
        .trim()
        .replace(/\s+/g, " ")
        .slice(0, 80);
}

function getUnlockStore(env) {
    return env.SECRET_LOG || env.PROFILE_VIEWS || null;
}

async function postUnlockWebhook(env, record) {
    if (!env.SECRET_UNLOCK_WEBHOOK_URL) return;

    await fetch(env.SECRET_UNLOCK_WEBHOOK_URL, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
            content: `Secret unlocked by: ${record.visitorName || "Unknown"}\nTime: ${record.unlockedAt}\nIP hash: ${record.ipHash.slice(0, 12)}`
        })
    }).catch(() => {});
}

async function logSecretUnlock(context, visitorName) {
    const { request, env } = context;
    const store = getUnlockStore(env);
    const unlockedAt = new Date().toISOString();
    const salt = env.VIEW_COUNTER_SALT || "holyfox-secret-unlock-v1";
    const ipHash = await sha256Hex(`${salt}|secret-unlock|${getClientIp(request)}`);
    const record = {
        visitorName: cleanVisitorName(visitorName) || "Anonymous",
        unlockedAt,
        ipHash,
        country: request.headers.get("CF-IPCountry") || "",
        userAgent: request.headers.get("User-Agent") || ""
    };

    const writes = [];
    if (store) {
        const total = Number(await store.get(UNLOCK_TOTAL_KEY) || "0") + 1;
        writes.push(store.put(UNLOCK_TOTAL_KEY, String(total)));
        writes.push(store.put(`${UNLOCK_KEY_PREFIX}${unlockedAt}:${ipHash.slice(0, 16)}`, JSON.stringify(record)));
    }
    writes.push(postUnlockWebhook(env, record));

    await Promise.all(writes);
}

export async function onRequestOptions() {
    return new Response(null, { status: 204 });
}

export async function onRequestPost(context) {
    const { request, env } = context;
    const sessionSecret = env.SECRET_SESSION_KEY;

    if (!sessionSecret) {
        return jsonResponse(
            { error: "missing_secret_session_key" },
            { status: 500 }
        );
    }

    let payload;
    try {
        payload = await request.json();
    } catch {
        payload = {};
    }

    const answers = Array.isArray(payload?.answers) ? payload.answers : [];
    const visitorName = cleanVisitorName(payload?.visitorName);
    const unlocked = await verifySecretAnswers(answers);

    if (!unlocked) {
        return jsonResponse(
            { unlocked: false },
            {
                status: 403,
                headers: {
                    "Set-Cookie": clearSessionCookie(SESSION_COOKIE)
                }
            }
        );
    }

    const token = await signSession(
        {
            unlocked: true,
            visitorName: visitorName || "Anonymous",
            exp: Date.now() + SESSION_MAX_AGE * 1000
        },
        sessionSecret
    );

    const logPromise = logSecretUnlock(context, visitorName);
    if (typeof context.waitUntil === "function") context.waitUntil(logPromise);
    else await logPromise;

    return jsonResponse(
        { unlocked: true, visitorName: visitorName || "Anonymous" },
        {
            headers: {
                "Set-Cookie": buildSessionCookie(SESSION_COOKIE, token, SESSION_MAX_AGE)
            }
        }
    );
}

export function onRequest(context) {
    if (context.request.method === "OPTIONS") return onRequestOptions();
    if (context.request.method !== "POST") return methodNotAllowed("POST, OPTIONS");
    return onRequestPost(context);
}
