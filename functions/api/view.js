import {
    getClientIp,
    jsonResponse,
    methodNotAllowed,
    normalizeClientIp,
    resolveVisitorIdentity,
    sha256Hex
} from "../_lib/utils.js";

const TOTAL_KEY = "views:total";
const VIEWER_KEY_PREFIX = "viewer:";
const VIEWER_VID_PREFIX = "viewer:vid:";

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
    const { visitorId, cookieHeader } = resolveVisitorIdentity(request);
    const rawIp = getClientIp(request);
    const normIp = normalizeClientIp(rawIp);

    const [vidHash, normIpHash, rawIpHash] = await Promise.all([
        sha256Hex(`${salt}|vid|${visitorId}`),
        sha256Hex(`${salt}|${normIp}`),
        rawIp !== normIp ? sha256Hex(`${salt}|${rawIp}`) : Promise.resolve("")
    ]);

    const vidKey = `${VIEWER_VID_PREFIX}${vidHash}`;
    const normIpKey = `${VIEWER_KEY_PREFIX}${normIpHash}`;
    const rawIpKey = rawIpHash ? `${VIEWER_KEY_PREFIX}${rawIpHash}` : "";

    const [existingVid, existingNormIp, existingRawIp, totalRaw] = await Promise.all([
        store.get(vidKey),
        store.get(normIpKey),
        rawIpKey ? store.get(rawIpKey) : Promise.resolve(null),
        store.get(TOTAL_KEY)
    ]);

    let views = Number(totalRaw || "0");
    let counted = false;
    const nowIso = new Date().toISOString();

    if (!existingVid && !existingNormIp && !existingRawIp) {
        counted = true;
        views += 1;
        await Promise.all([
            store.put(vidKey, nowIso),
            store.put(normIpKey, nowIso),
            store.put(TOTAL_KEY, String(views))
        ]);
    } else {
        // Backfill missing identity key so returning visits via either cookie/localStorage or IP stay recognized.
        const writes = [];
        if (!existingVid) writes.push(store.put(vidKey, nowIso));
        if (!existingNormIp) writes.push(store.put(normIpKey, nowIso));
        if (writes.length) await Promise.all(writes);
    }

    return jsonResponse(
        { views, counted, visitorId },
        { headers: { "set-cookie": cookieHeader } }
    );
}

export function onRequest(context) {
    if (context.request.method === "OPTIONS") return onRequestOptions();
    if (context.request.method === "POST") return onRequestPost(context);
    return methodNotAllowed("POST, OPTIONS");
}
