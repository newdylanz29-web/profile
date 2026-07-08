import {
    jsonResponse,
    methodNotAllowed,
    parseCookies,
    verifySession
} from "../_lib/utils.js";

const SESSION_COOKIE = "holyfox_secret_session";

export async function onRequestOptions() {
    return new Response(null, { status: 204 });
}

async function getUnlockedSecret(context) {
    const { request, env } = context;
    const sessionSecret = env.SECRET_SESSION_KEY;

    if (!sessionSecret) {
        return {
            error: { error: "missing_secret_session_key" },
            status: 500
        };
    }

    const cookies = parseCookies(request);
    const session = await verifySession(cookies[SESSION_COOKIE], sessionSecret);

    if (!session?.unlocked) {
        return {
            error: { error: "secret_locked" },
            status: 403
        };
    }

    const secretUrl = env.SECRET_URL;
    const secretLabel = env.SECRET_LABEL || "Mo duong link bi mat";

    if (!secretUrl) {
        return {
            error: { error: "missing_secret_url" },
            status: 500
        };
    }

    return { secretUrl, secretLabel, session };
}

export async function onRequestGet(context) {
    const result = await getUnlockedSecret(context);

    if (result.error) {
        return jsonResponse(
            result.error,
            { status: result.status }
        );
    }

    return new Response(null, {
        status: 302,
        headers: {
            "Location": result.secretUrl,
            "cache-control": "no-store, no-cache, must-revalidate, max-age=0"
        }
    });
}

export async function onRequestPost(context) {
    const result = await getUnlockedSecret(context);

    if (result.error) {
        return jsonResponse(
            result.error,
            { status: result.status }
        );
    }

    return jsonResponse({
        url: result.secretUrl,
        label: result.secretLabel,
        openUrl: "/api/secret-link",
        visitorName: result.session.visitorName || ""
    });
}

export function onRequest(context) {
    if (context.request.method === "OPTIONS") return onRequestOptions();
    if (context.request.method === "GET") return onRequestGet(context);
    if (context.request.method !== "POST") return methodNotAllowed("GET, POST, OPTIONS");
    return onRequestPost(context);
}
