import { getClientIp, jsonResponse, methodNotAllowed, sha256Hex } from "../_lib/utils.js";

const TOTAL_KEY = "views:total";
const VIEWER_KEY_PREFIX = "viewer:";

export async function onRequestOptions() {
    return new Response(null, { status: 204 });
}

export async function onRequestPost(context) {
    const { request, env } = context;
    const store = env.PROFILE_VIEWS;

    if (!store) {
        return jsonResponse(
            { error: "missing_profile_views_binding" },
            { status: 500 }
        );
    }

    const salt = env.VIEW_COUNTER_SALT || "holyfox-profile-view-counter-v2";
    const ipHash = await sha256Hex(`${salt}|${getClientIp(request)}`);
    const viewerKey = `${VIEWER_KEY_PREFIX}${ipHash}`;

    const existingViewer = await store.get(viewerKey);
    let views = Number(await store.get(TOTAL_KEY) || "0");
    let counted = false;

    if (!existingViewer) {
        counted = true;
        views += 1;
        await Promise.all([
            store.put(viewerKey, new Date().toISOString()),
            store.put(TOTAL_KEY, String(views))
        ]);
    }

    return jsonResponse({ views, counted });
}

export function onRequest(context) {
    if (context.request.method === "OPTIONS") return onRequestOptions();
    if (context.request.method !== "POST") return methodNotAllowed("POST, OPTIONS");
    return onRequestPost(context);
}
