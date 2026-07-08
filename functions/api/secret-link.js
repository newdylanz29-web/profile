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

export async function onRequestPost(context) {
    const { request, env } = context;
    const sessionSecret = env.SECRET_SESSION_KEY;

    if (!sessionSecret) {
        return jsonResponse(
            { error: "missing_secret_session_key" },
            { status: 500 }
        );
    }

    const cookies = parseCookies(request);
    const session = await verifySession(cookies[SESSION_COOKIE], sessionSecret);

    if (!session?.unlocked) {
        return jsonResponse(
            { error: "secret_locked" },
            { status: 403 }
        );
    }

    const secretUrl = env.SECRET_URL;
    const secretLabel = env.SECRET_LABEL || "Mở đường link bí mật";

    if (!secretUrl) {
        return jsonResponse(
            { error: "missing_secret_url" },
            { status: 500 }
        );
    }

    return jsonResponse({
        url: secretUrl,
        label: secretLabel,
        visitorName: session.visitorName || ""
    });
}

export function onRequest(context) {
    if (context.request.method === "OPTIONS") return onRequestOptions();
    if (context.request.method !== "POST") return methodNotAllowed("POST, OPTIONS");
    return onRequestPost(context);
}
