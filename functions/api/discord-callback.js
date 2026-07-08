import { jsonResponse, methodNotAllowed, parseCookies } from "../_lib/utils.js";
import {
    DISCORD_PROFILE_KEY,
    DISCORD_STATE_COOKIE,
    DISCORD_TOKEN_KEY,
    buildPublicDiscordProfile,
    clearStateCookie,
    exchangeDiscordCode,
    fetchDiscordApi,
    getDiscordStore,
    htmlResult,
    requireDiscordOAuthConfig
} from "../_lib/discord.js";

async function fetchProfileFromToken(accessToken) {
    const user = await fetchDiscordApi("/users/@me", accessToken);
    let guilds = [];

    try {
        guilds = await fetchDiscordApi("/users/@me/guilds?with_counts=true", accessToken);
    } catch {
        guilds = [];
    }

    return buildPublicDiscordProfile(user, guilds);
}

export async function onRequestGet(context) {
    const { request, env } = context;
    const url = new URL(request.url);
    const code = url.searchParams.get("code");
    const state = url.searchParams.get("state");
    const cookies = parseCookies(request);
    const clearCookieHeader = clearStateCookie();

    if (!code || !state || cookies[DISCORD_STATE_COOKIE] !== state) {
        return htmlResult("Discord connect failed", "State khong hop le. Hay thu ket noi lai.", 400, {
            "set-cookie": clearCookieHeader
        });
    }

    const store = getDiscordStore(env);
    if (!store) {
        return jsonResponse({ error: "missing_discord_store" }, { status: 500 });
    }

    const { config, response } = requireDiscordOAuthConfig(env, request);
    if (response) return response;

    try {
        const token = await exchangeDiscordCode({ code, config });
        const profile = await fetchProfileFromToken(token.access_token);

        if (config.targetUserId && profile.user.id !== config.targetUserId) {
            return htmlResult("Wrong Discord account", "Tai khoan nay khong trung voi DISCORD_TARGET_USER_ID.", 403, {
                "set-cookie": clearCookieHeader
            });
        }

        const expiresAt = Date.now() + Math.max(Number(token.expires_in || 0) - 60, 60) * 1000;
        await store.put(DISCORD_TOKEN_KEY, JSON.stringify({
            accessToken: token.access_token,
            refreshToken: token.refresh_token,
            tokenType: token.token_type || "Bearer",
            expiresAt
        }));
        await store.put(DISCORD_PROFILE_KEY, JSON.stringify(profile));

        return htmlResult("Discord connected", "Da dong bo Discord vao profile web.", 200, {
            "set-cookie": clearCookieHeader
        });
    } catch (error) {
        return htmlResult("Discord connect failed", "Cloudflare khong lay duoc du lieu Discord. Kiem tra Client ID, Client Secret va Redirect URI.", 500, {
            "set-cookie": clearCookieHeader
        });
    }
}

export function onRequest(context) {
    if (context.request.method !== "GET") return methodNotAllowed("GET");
    return onRequestGet(context);
}
