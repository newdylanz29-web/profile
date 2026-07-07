import {
    buildSessionCookie,
    clearSessionCookie,
    jsonResponse,
    methodNotAllowed,
    signSession,
    verifySecretAnswers
} from "../_lib/utils.js";

const SESSION_COOKIE = "holyfox_secret_session";
const SESSION_MAX_AGE = 60 * 60;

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
            exp: Date.now() + SESSION_MAX_AGE * 1000
        },
        sessionSecret
    );

    return jsonResponse(
        { unlocked: true },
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
