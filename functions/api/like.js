import { getClientIp, jsonResponse, methodNotAllowed, sha256Hex } from "../_lib/utils.js";

const TOTAL_KEY = "likes:total";
const LIKE_KEY_PREFIX = "like:";

async function getLikeState(request, env) {
    const store = env.PROFILE_VIEWS || env.PROFILE_LIKES;
    if (!store) {
        return {
            response: jsonResponse(
                { error: "missing_profile_views_binding" },
                { status: 500 }
            )
        };
    }

    const salt = env.VIEW_COUNTER_SALT || "holyfox-profile-like-v1";
    const ipHash = await sha256Hex(`${salt}|like|${getClientIp(request)}`);
    const likeKey = `${LIKE_KEY_PREFIX}${ipHash}`;
    const total = Number(await store.get(TOTAL_KEY) || "0");
    const liked = Boolean(await store.get(likeKey));

    return { store, likeKey, total, liked };
}

export async function onRequestOptions() {
    return new Response(null, { status: 204 });
}

export async function onRequestGet(context) {
    const state = await getLikeState(context.request, context.env);
    if (state.response) return state.response;
    return jsonResponse({ likes: state.total, liked: state.liked });
}

export async function onRequestPost(context) {
    const state = await getLikeState(context.request, context.env);
    if (state.response) return state.response;

    let likes = state.total;
    let counted = false;

    if (!state.liked) {
        counted = true;
        likes += 1;
        await Promise.all([
            state.store.put(state.likeKey, new Date().toISOString()),
            state.store.put(TOTAL_KEY, String(likes))
        ]);
    }

    return jsonResponse({ likes, liked: true, counted });
}

export function onRequest(context) {
    if (context.request.method === "OPTIONS") return onRequestOptions();
    if (context.request.method === "GET") return onRequestGet(context);
    if (context.request.method === "POST") return onRequestPost(context);
    return methodNotAllowed("GET, POST, OPTIONS");
}
