import { jsonResponse } from "./utils.js";

export const DISCORD_API_BASE = "https://discord.com/api/v10";
export const DISCORD_CDN_BASE = "https://cdn.discordapp.com";
export const DISCORD_PROFILE_KEY = "discord:profile";
export const DISCORD_TOKEN_KEY = "discord:token";
export const DISCORD_STATE_COOKIE = "holyfox_discord_state";

const DISCORD_EPOCH = 1420070400000n;
const NITRO_BADGE_URL = `${DISCORD_CDN_BASE}/assets/content/f61ddf640d11d9bdfaf9de265eb862edf28986b659e545f293b54adf229433af.svg`;

const ACCOUNT_AGE_BADGES = [
    { name: "Seed", imageUrl: `${DISCORD_CDN_BASE}/assets/content/dda73966211a0c16533f8fcd9f1f27c27a628ef562927270e79df9b9c5e6cb12.svg` },
    { name: "Sprout", imageUrl: `${DISCORD_CDN_BASE}/assets/content/74e1884f930b0d69986f92aeea77d3ff3d3d00c540f386b63e6ebb382d5e927d.svg` },
    { name: "Bud", imageUrl: `${DISCORD_CDN_BASE}/assets/content/217dab12dcb72d4c95f2863e9dddd5c42003345a001684ea55a736172f32eea1.svg` },
    { name: "Sapling", imageUrl: `${DISCORD_CDN_BASE}/assets/content/26b89419a4f562ab31a1a72eac04833aa1026af937f1d53c088ec258df3db84b.svg` },
    { name: "Blossom", imageUrl: `${DISCORD_CDN_BASE}/assets/content/1db184b6d10a61a37dc30efdc74d587560fac5291c8bb329977e93bb5a312602.svg` },
    { name: "Redwood", imageUrl: `${DISCORD_CDN_BASE}/assets/content/6b0f2ed5be272942eeabea3a0289027d164c7b1ce6a76166d1c928a57db762c5.svg` },
    { name: "Sequoia", imageUrl: `${DISCORD_CDN_BASE}/assets/content/c095e3e73591843a22dc979d1fcfe3d6cf6841d1f51387d208d19f8bed01deb7.svg` },
    { name: "Bristlecone", imageUrl: `${DISCORD_CDN_BASE}/assets/content/867feeff5acd481c80bae557c586718fb5390bbaaa1cbde55fae296a7884e799.svg` },
    { name: "Stromatolite", imageUrl: `${DISCORD_CDN_BASE}/assets/content/a6f4c487be2aa012f41f1fba40e664f914ede9251f4b967d890ab5c065a29fb7.svg` },
    { name: "Primordial", imageUrl: `${DISCORD_CDN_BASE}/assets/content/1d8caace0299b12bcc469c35ce927e838abd9c645a22fe7c556f4394e57fa79b.svg` }
];

const USER_FLAG_BADGES = [
    { bit: 1 << 0, id: "staff", label: "Staff", imageUrl: `${DISCORD_CDN_BASE}/badge-icons/5e74e9b61934fc1f67c65515d1f7e60d.png` },
    { bit: 1 << 1, id: "partner", label: "Partner", imageUrl: `${DISCORD_CDN_BASE}/badge-icons/3f9748e53446a137a052f3454e2de41e.png` },
    { bit: 1 << 2, id: "hypesquad", label: "HypeSquad Events", imageUrl: `${DISCORD_CDN_BASE}/badge-icons/bf01d1073931f921909045f3a39fd264.png` },
    { bit: 1 << 3, id: "bug_hunter", label: "Bug Hunter", imageUrl: `${DISCORD_CDN_BASE}/badge-icons/2717692c7dca7289b35297368a940dd0.png` },
    { bit: 1 << 6, id: "bravery", label: "HypeSquad Bravery", imageUrl: `${DISCORD_CDN_BASE}/badge-icons/8a88d63823d8a71cd5e390baa45efa02.png` },
    { bit: 1 << 7, id: "brilliance", label: "HypeSquad Brilliance", imageUrl: `${DISCORD_CDN_BASE}/badge-icons/011940fd013da3f7fb926e4a1cd2e618.png` },
    { bit: 1 << 8, id: "balance", label: "HypeSquad Balance", imageUrl: `${DISCORD_CDN_BASE}/badge-icons/3aa41de486fa12454c3761e8e223442e.png` },
    { bit: 1 << 9, id: "early_supporter", label: "Early Supporter", imageUrl: `${DISCORD_CDN_BASE}/badge-icons/7060786766c9c840eb3019e725d2b358.png` },
    { bit: 1 << 14, id: "bug_hunter_2", label: "Bug Hunter 2", imageUrl: `${DISCORD_CDN_BASE}/badge-icons/848f79194d4be5ff5f81505cbd0ce1e6.png` },
    { bit: 1 << 17, id: "early_developer", label: "Early Developer", imageUrl: `${DISCORD_CDN_BASE}/badge-icons/6df5892e0f35b051f8b61eace34f4967.png` },
    { bit: 1 << 18, id: "moderator_alumni", label: "Moderator Alumni", imageUrl: `${DISCORD_CDN_BASE}/badge-icons/fee1624003e2fee35cb398e125dc479b.png` },
    { bit: 1 << 22, id: "active_developer", label: "Active Developer", imageUrl: `${DISCORD_CDN_BASE}/badge-icons/6bdc42827a38498929a4920da12695d9.png` }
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
    return `${DISCORD_CDN_BASE}/avatar-decoration-presets/${decoration.asset}.png?size=${size}&passthrough=true`;
}

export function discordGuildIconUrl(guild, size = 96) {
    if (!guild?.id || !guild?.icon) return "";
    const extension = String(guild.icon).startsWith("a_") ? "gif" : "png";
    return `${DISCORD_CDN_BASE}/icons/${guild.id}/${guild.icon}.${extension}?size=${size}`;
}

export function discordGuildTagBadgeUrl(guildId, badge, size = 16) {
    if (!guildId || !badge) return "";
    return `${DISCORD_CDN_BASE}/clan-badges/${guildId}/${badge}.png?size=${size}`;
}

export function mapDiscordBadges(publicFlags = 0) {
    return USER_FLAG_BADGES
        .filter(badge => (Number(publicFlags) & badge.bit) === badge.bit)
        .map(({ bit, ...badge }) => badge);
}

export function getDiscordAccountAgeBadge(userId, now = new Date()) {
    if (!userId || !/^\d+$/.test(String(userId))) return null;
    const createdMs = Number((BigInt(userId) >> 22n) + DISCORD_EPOCH);
    if (!Number.isFinite(createdMs) || createdMs <= 0) return null;
    const created = new Date(createdMs);
    let years = now.getUTCFullYear() - created.getUTCFullYear();
    const monthDiff = now.getUTCMonth() - created.getUTCMonth();
    if (monthDiff < 0 || (monthDiff === 0 && now.getUTCDate() < created.getUTCDate())) {
        years -= 1;
    }
    if (years < 1) return null;
    const clampedYears = Math.min(years, ACCOUNT_AGE_BADGES.length);
    const tier = ACCOUNT_AGE_BADGES[clampedYears - 1];
    return {
        id: "account_age",
        label: `Account Age: ${tier.name} (${years >= 10 ? "10+" : years} ${years === 1 ? "Year" : "Years"})`,
        imageUrl: tier.imageUrl
    };
}

export function buildPublicDiscordProfile(user, guilds = []) {
    const publicFlags = Number(user?.public_flags || 0);
    const displayName = user?.global_name || user?.username || "Discord";
    const primaryGuild = user?.primary_guild || null;
    const primaryGuildId = primaryGuild?.identity_guild_id || "";
    const matchedPrimaryGuild = primaryGuildId && Array.isArray(guilds)
        ? guilds.find(guild => guild.id === primaryGuildId)
        : null;
    const badges = mapDiscordBadges(publicFlags);
    const premiumType = Number(user?.premium_type || 0);
    if (premiumType > 0) {
        badges.unshift({
            id: "nitro",
            label: premiumType === 2 ? "Nitro" : "Nitro Basic",
            imageUrl: NITRO_BADGE_URL
        });
    }
    const accountAgeBadge = getDiscordAccountAgeBadge(user?.id);
    if (accountAgeBadge) {
        badges.unshift(accountAgeBadge);
    }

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
            premiumType,
            accentColor: user?.accent_color || null,
            badges,
            primaryGuild: primaryGuild ? {
                id: primaryGuildId,
                tag: primaryGuild.identity_enabled === false ? "" : primaryGuild.tag || "",
                badge: primaryGuild.badge || "",
                badgeUrl: discordGuildTagBadgeUrl(primaryGuildId, primaryGuild.badge, 16),
                name: matchedPrimaryGuild?.name || "",
                iconUrl: discordGuildIconUrl(matchedPrimaryGuild)
            } : null,
            collectibles: user?.collectibles || null
        },
        guilds: [],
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

const appIconCache = new Map();

async function fetchDiscordAppIcon(appId) {
    const id = String(appId || "").trim();
    if (!id || !/^\d+$/.test(id)) return "";
    if (appIconCache.has(id)) return appIconCache.get(id);
    try {
        const res = await fetch(`${DISCORD_API_BASE}/applications/${id}/rpc`, {
            headers: { Accept: "application/json" },
            signal: AbortSignal.timeout(1500)
        });
        if (!res.ok) return "";
        const data = await res.json();
        const hash = data?.icon || data?.cover_image || "";
        const url = hash ? `${DISCORD_CDN_BASE}/app-icons/${id}/${hash}.png?size=160` : "";
        appIconCache.set(id, url);
        return url;
    } catch {
        return "";
    }
}

export async function fetchDiscordPresence(config) {
    if (!config.useLanyard || !config.lanyardUserId) return null;

    try {
        const response = await fetch(`https://api.lanyard.rest/v1/users/${config.lanyardUserId}`, {
            headers: { Accept: "application/json" },
            signal: AbortSignal.timeout(1800)
        });
        if (!response.ok) return null;
        const payload = await response.json();
        if (!payload?.success || !payload?.data) return null;

        const rawActivities = Array.isArray(payload.data.activities) ? payload.data.activities : [];
        const activities = await Promise.all(rawActivities.map(async (act) => {
            if (!act || act.type === 4 || act.assets?.large_image || !act.application_id) return act;
            const appIconUrl = await fetchDiscordAppIcon(act.application_id);
            return appIconUrl ? { ...act, app_icon_url: appIconUrl } : act;
        }));

        return {
            status: payload.data.discord_status || "offline",
            activities,
            activeOnMobile: payload.data.active_on_discord_mobile === true,
            activeOnDesktop: payload.data.active_on_discord_desktop === true,
            activeOnWeb: payload.data.active_on_discord_web === true,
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
