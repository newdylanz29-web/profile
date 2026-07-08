import { jsonResponse } from "./utils.js";

export const DISCORD_API_BASE = "https://discord.com/api/v10";
export const DISCORD_CDN_BASE = "https://cdn.discordapp.com";
export const DISCORD_PROFILE_KEY = "discord:profile";
export const DISCORD_TOKEN_KEY = "discord:token";
export const DISCORD_STATE_COOKIE = "holyfox_discord_state";

const USER_FLAG_BADGES = [
    { bit: 1 << 0, label: "Staff" },
    { bit: 1 << 1, label: "Partner" },
    { bit: 1 << 2, label: "HypeSquad" },
    { bit: 1 << 3, label: "Bug Hunter" },
    { bit: 1 << 6, label: "Bravery" },
    { bit: 1 << 7, label: "Brilliance" },
    { bit: 1 << 8, label: "Balance" },
    { bit: 1 << 9, label: "Early Supporter" },
    { bit: 1 << 10, label: "Team" },
    { bit: 1 << 14, label: "Bug Hunter 2" },
    { bit: 1 << 16, label: "Verified Bot" },
    { bit: 1 << 17, label: "Early Developer" },
    { bit: 1 << 18, label: "Moderator Alumni" },
    { bit: 1 << 19, label: "HTTP Bot" },
    { bit: 1 << 22, label: "Active Developer" }
];

export function getDiscordStore(env) {
    return env.DISCORD_PROFILE || env.PROFILE_VIEWS || null;
}

export function getDiscordConfig(env, request) {
    return {
        clientId: env.DISCORD_CLIENT_ID || "",
        clientSecret: env.DISCORD_CLIENT_SECRET || "",
        redirectUri: env.DISCORD_REDIRECT_URI || new URL("/api/discord/callback", request.url).href,
        targetUserId: env.DISCORD_TARGET_USER_ID || "",
        lanyardUserId: env.DISCORD_LANYARD_USER_ID || env.DISCORD_TARGET_USER_ID || "",
        useLanyard: env.DISCORD_USE_LANYARD !== "false",
        refreshMaxAgeMs: Math.max(Number(env.DISCORD_PROFILE_MAX_AGE_SECONDS || 600), 60) * 1000
    };
}

export function requireDiscordOAuthConfig(env, request) {
    const config = getDiscordConfig(env, request);
    const missing = [];
    if (!config.clientId) missing.push("DISCORD_CLIENT_ID");
    if (!config.clientSecret) missing.push("DISCORD_CLIENT_SECRET");
    if (!config.redirectUri) missing.push("DISCORD_REDIRECT_URI");

    if (missing.length) {
        return {
            config,
            response: jsonResponse({ error: "missing_discord_config", missing }, { status: 500 })
        };
    }

    return { config, response: null };
}

export function createRandomToken(byteLength = 24) {
    const bytes = new Uint8Array(byteLength);
    crypto.getRandomValues(bytes);
    let binary = "";
    for (const byte of bytes) binary += String.fromCharCode(byte);
    return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

export function stateCookie(value, maxAgeSeconds = 600) {
    return `${DISCORD_STATE_COOKIE}=${encodeURIComponent(value)}; Max-Age=${maxAgeSeconds}; Path=/; HttpOnly; Secure; SameSite=Lax`;
}

export function clearStateCookie() {
    return `${DISCORD_STATE_COOKIE}=; Max-Age=0; Path=/; HttpOnly; Secure; SameSite=Lax`;
}

export function discordAvatarUrl(user, size = 160) {
    if (!user?.id || !user?.avatar) return `${DISCORD_CDN_BASE}/embed/avatars/0.png`;
    const extension = String(user.avatar).startsWith("a_") ? "gif" : "png";
    return `${DISCORD_CDN_BASE}/avatars/${user.id}/${user.avatar}.${extension}?size=${size}`;
}

export function discordBannerUrl(user, size = 600) {
    if (!user?.id || !user?.banner) return "";
    const extension = String(user.banner).startsWith("a_") ? "gif" : "png";
    return `${DISCORD_CDN_BASE}/banners/${user.id}/${user.banner}.${extension}?size=${size}`;
}

export function discordAvatarDecorationUrl(decoration, size = 240) {
    if (!decoration?.asset) return "";
    return `${DISCORD_CDN_BASE}/avatar-decoration-presets/${decoration.asset}.png?size=${size}&passthrough=false`;
}

export function discordGuildIconUrl(guild, size = 96) {
    if (!guild?.id || !guild?.icon) return "";
    const extension = String(guild.icon).startsWith("a_") ? "gif" : "png";
    return `${DISCORD_CDN_BASE}/icons/${guild.id}/${guild.icon}.${extension}?size=${size}`;
}

export function mapDiscordBadges(publicFlags = 0) {
    return USER_FLAG_BADGES
        .filter(badge => (Number(publicFlags) & badge.bit) === badge.bit)
        .map(badge => badge.label);
}

export function buildPublicDiscordProfile(user, guilds = []) {
    const publicFlags = Number(user?.public_flags || 0);
    const displayName = user?.global_name || user?.username || "Discord";
    const primaryGuild = user?.primary_guild || null;

    return {
        connected: true,
        refreshedAt: new Date().toISOString(),
        user: {
            id: user?.id || "",
            username: user?.username || "",
            globalName: user?.global_name || "",
            displayName,
            discriminator: user?.discriminator || "",
            avatarUrl: discordAvatarUrl(user),
            bannerUrl: discordBannerUrl(user),
            decorationUrl: discordAvatarDecorationUrl(user?.avatar_decoration_data),
            publicFlags,
            badges: mapDiscordBadges(publicFlags),
            primaryGuild: primaryGuild ? {
                id: primaryGuild.identity_guild_id || "",
                tag: primaryGuild.identity_enabled === false ? "" : primaryGuild.tag || "",
                badge: primaryGuild.badge || ""
            } : null,
            collectibles: user?.collectibles || null
        },
        guilds: Array.isArray(guilds) ? guilds.map(guild => ({
            id: guild.id || "",
            name: guild.name || "",
            iconUrl: discordGuildIconUrl(guild),
            owner: Boolean(guild.owner),
            features: Array.isArray(guild.features) ? guild.features : []
        })) : [],
        guildCount: Array.isArray(guilds) ? guilds.length : 0
    };
}

export async function fetchDiscordApi(path, accessToken) {
    const response = await fetch(`${DISCORD_API_BASE}${path}`, {
        headers: {
            Accept: "application/json",
            Authorization: `Bearer ${accessToken}`
        }
    });

    if (!response.ok) {
        const text = await response.text().catch(() => "");
        throw new Error(`discord_api_${response.status}:${text.slice(0, 180)}`);
    }

    return response.json();
}

export async function exchangeDiscordCode({ code, config }) {
    const body = new URLSearchParams({
        client_id: config.clientId,
        client_secret: config.clientSecret,
        grant_type: "authorization_code",
        code,
        redirect_uri: config.redirectUri
    });

    const response = await fetch(`${DISCORD_API_BASE}/oauth2/token`, {
        method: "POST",
        headers: { "content-type": "application/x-www-form-urlencoded" },
        body
    });

    if (!response.ok) {
        const text = await response.text().catch(() => "");
        throw new Error(`discord_token_${response.status}:${text.slice(0, 180)}`);
    }

    return response.json();
}

export async function refreshDiscordToken({ refreshToken, config }) {
    const body = new URLSearchParams({
        client_id: config.clientId,
        client_secret: config.clientSecret,
        grant_type: "refresh_token",
        refresh_token: refreshToken
    });

    const response = await fetch(`${DISCORD_API_BASE}/oauth2/token`, {
        method: "POST",
        headers: { "content-type": "application/x-www-form-urlencoded" },
        body
    });

    if (!response.ok) {
        const text = await response.text().catch(() => "");
        throw new Error(`discord_refresh_${response.status}:${text.slice(0, 180)}`);
    }

    return response.json();
}

export async function fetchDiscordPresence(config) {
    if (!config.useLanyard || !config.lanyardUserId) return null;

    try {
        const response = await fetch(`https://api.lanyard.rest/v1/users/${config.lanyardUserId}`, {
            headers: { Accept: "application/json" }
        });
        if (!response.ok) return null;
        const payload = await response.json();
        if (!payload?.success || !payload?.data) return null;
        return {
            status: payload.data.discord_status || "offline",
            activities: Array.isArray(payload.data.activities) ? payload.data.activities : [],
            spotify: payload.data.spotify || null
        };
    } catch {
        return null;
    }
}

export function htmlResult(title, message, status = 200, headers = {}) {
    const safeTitle = String(title).replace(/[<>&"]/g, "");
    const safeMessage = String(message).replace(/[<>&"]/g, "");
    return new Response(`<!doctype html><html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${safeTitle}</title><style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#0b0b10;color:#fff;font-family:Inter,Arial,sans-serif}.box{width:min(420px,92vw);text-align:center;padding:28px;border:1px solid rgba(255,255,255,.16);background:rgba(255,255,255,.08);border-radius:18px;box-shadow:0 20px 50px rgba(0,0,0,.35)}a{color:#9db4ff}</style></head><body><div class="box"><h1>${safeTitle}</h1><p>${safeMessage}</p><p><a href="/">Quay ve trang chinh</a></p></div></body></html>`, {
        status,
        headers: {
            "content-type": "text/html; charset=utf-8",
            "cache-control": "no-store",
            ...headers
        }
    });
}
