import {
    getClientIp,
    jsonResponse,
    methodNotAllowed,
    normalizeClientIp,
    resolveVisitorIdentity,
    sha256Hex
} from "../_lib/utils.js";

const TOTAL_KEY = "likes:total";
const LIKE_KEY_PREFIX = "like:";
const LIKE_VID_PREFIX = "like:vid:";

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
    const { visitorId, cookieHeader } = resolveVisitorIdentity(request);
    const rawIp = getClientIp(request);
    const normIp = normalizeClientIp(rawIp);

    const [vidHash, normIpHash, rawIpHash] = await Promise.all([
        sha256Hex(`${salt}|like:vid|${visitorId}`),
        sha256Hex(`${salt}|like|${normIp}`),
        rawIp !== normIp ? sha256Hex(`${salt}|like|${rawIp}`) : Promise.resolve("")
    ]);

    const vidKey = `${LIKE_VID_PREFIX}${vidHash}`;
    const normIpKey = `${LIKE_KEY_PREFIX}${normIpHash}`;
    const rawIpKey = rawIpHash ? `${LIKE_KEY_PREFIX}${rawIpHash}` : "";

    const [existingVid, existingNormIp, existingRawIp, totalRaw] = await Promise.all([
        store.get(vidKey),
        store.get(normIpKey),
        rawIpKey ? store.get(rawIpKey) : Promise.resolve(null),
        store.get(TOTAL_KEY)
    ]);

    const total = Number(totalRaw || "0");
    const liked = Boolean(existingVid || existingNormIp || existingRawIp);

    if (liked && (!existingVid || !existingNormIp)) {
        const nowIso = new Date().toISOString();
        const writes = [];
        if (!existingVid) writes.push(store.put(vidKey, nowIso));
        if (!existingNormIp) writes.push(store.put(normIpKey, nowIso));
        if (writes.length) await Promise.all(writes);
    }

    return { store, vidKey, normIpKey, total, liked, visitorId, cookieHeader };
}

export async function onRequestOptions() {
    return new Response(null, { status: 204 });
}

export async function onRequestGet(context) {
    const state = await getLikeState(context.request, context.env);
    if (state.response) return state.response;
    return jsonResponse(
        { likes: state.total, liked: state.liked, visitorId: state.visitorId },
        { headers: { "set-cookie": state.cookieHeader } }
    );
}

export async function onRequestPost(context) {
    const state = await getLikeState(context.request, context.env);
    if (state.response) return state.response;

    let likes = state.total;
    let counted = false;

    if (!state.liked) {
        counted = true;
        likes += 1;
        const nowIso = new Date().toISOString();
        await Promise.all([
            state.store.put(state.vidKey, nowIso),
            state.store.put(state.normIpKey, nowIso),
            state.store.put(TOTAL_KEY, String(likes))
        ]);
    }

    return jsonResponse(
        { likes, liked: true, counted, visitorId: state.visitorId },
        { headers: { "set-cookie": state.cookieHeader } }
    );
}

export function onRequest(context) {
    if (context.request.method === "OPTIONS") return onRequestOptions();
    if (context.request.method === "GET") return onRequestGet(context);
    if (context.request.method === "POST") return onRequestPost(context);
    return methodNotAllowed("GET, POST, OPTIONS");
}
