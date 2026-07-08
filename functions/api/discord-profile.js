import { jsonResponse, methodNotAllowed } from "../_lib/utils.js";
import {
    DISCORD_PROFILE_KEY,
    DISCORD_TOKEN_KEY,
    buildPublicDiscordProfile,
    fetchDiscordApi,
    fetchDiscordPresence,
    getDiscordConfig,
    getDiscordStore,
    refreshDiscordToken
} from "../_lib/discord.js";

async function readJson(store, key) {
    try {
        const value = await store.get(key);
        return value ? JSON.parse(value) : null;
    } catch {
        return null;
    }
}

async function refreshStoredProfile(store, config) {
    const storedToken = await readJson(store, DISCORD_TOKEN_KEY);
    if (!storedToken?.refreshToken || !config.clientId || !config.clientSecret) return null;

    const token = Date.now() < Number(storedToken.expiresAt || 0)
        ? storedToken
        : await refreshDiscordToken({ refreshToken: storedToken.refreshToken, config });

    const accessToken = token.accessToken || token.access_token;
    const user = await fetchDiscordApi("/users/@me", accessToken);
    const profile = buildPublicDiscordProfile(user);
    if (config.targetUserId && profile.user.id !== config.targetUserId) return null;

    if (token.access_token) {
        await store.put(DISCORD_TOKEN_KEY, JSON.stringify({
            accessToken: token.access_token,
            refreshToken: token.refresh_token || storedToken.refreshToken,
            tokenType: token.token_type || "Bearer",
            expiresAt: Date.now() + Math.max(Number(token.expires_in || 0) - 60, 60) * 1000
        }));
    }

    await store.put(DISCORD_PROFILE_KEY, JSON.stringify(profile));
    return profile;
}

function makeLightDiscordProfile(profile) {
    if (!profile || typeof profile !== "object") return profile;
    const user = { ...(profile.user || {}) };
    return {
        connected: profile.connected === true,
        refreshedAt: profile.refreshedAt || "",
        user,
        guildCount: Number(profile.guildCount || 0)
    };
}

export async function onRequestGet(context) {
    const { request, env } = context;
    const store = getDiscordStore(env);
    const config = getDiscordConfig(env, request);

    if (!store) {
        return jsonResponse({
            connected: false,
            loginAvailable: Boolean(config.clientId && config.clientSecret),
            error: "missing_discord_store"
        }, { status: 503 });
    }

    let profile = await readJson(store, DISCORD_PROFILE_KEY);
    const lastRefresh = Date.parse(profile?.refreshedAt || "");
    const stale = !Number.isFinite(lastRefresh) || Date.now() - lastRefresh > config.refreshMaxAgeMs;

    if (stale) {
        try {
            profile = await refreshStoredProfile(store, config) || profile;
        } catch {
            // Keep serving the previous public profile if Discord refresh is temporarily unavailable.
        }
    }

    if (!profile) {
        return jsonResponse({
            connected: false,
            loginAvailable: Boolean(config.clientId && config.clientSecret),
            error: "discord_not_connected"
        }, { status: 404 });
    }

    const presence = await fetchDiscordPresence(config);
    return jsonResponse({
        ...makeLightDiscordProfile(profile),
        presence,
        loginAvailable: Boolean(config.clientId && config.clientSecret)
    });
}

export function onRequest(context) {
    if (context.request.method !== "GET") return methodNotAllowed("GET");
    return onRequestGet(context);
}
