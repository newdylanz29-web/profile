document.onkeydown = function(e) {
    if(e.keyCode == 123) { return false; } 
    if(e.ctrlKey && e.shiftKey && e.keyCode == 'I'.charCodeAt(0)) { return false; } 
    if(e.ctrlKey && e.shiftKey && e.keyCode == 'C'.charCodeAt(0)) { return false; } 
    if(e.ctrlKey && e.shiftKey && e.keyCode == 'J'.charCodeAt(0)) { return false; } 
    if(e.ctrlKey && e.keyCode == 'U'.charCodeAt(0)) { return false; } 
}

const PROFILE_DATA = window.PROFILE_DATA || {};

function exposePublicHandlers() {
    const handlers = [
        ['openSecret', openSecret],
        ['closeSecret', closeSecret],
        ['submitSecretStep', submitSecretStep],
        ['openZoom', openZoom],
        ['closeZoom', closeZoom],
        ['revealText', revealText]
    ];

    handlers.forEach(([name, handler]) => {
        if (typeof handler === 'function') {
            window[name] = handler;
        }
    });
}

// Keep legacy inline HTML handlers working after moving JavaScript out of index.html.
exposePublicHandlers();

function readData(path, fallback) {
    const value = path.split('.').reduce((current, key) => {
        if (current && Object.prototype.hasOwnProperty.call(current, key)) return current[key];
        return undefined;
    }, PROFILE_DATA);
    return value === undefined || value === null ? fallback : value;
}

function readArray(path, fallback) {
    const value = readData(path, fallback);
    return Array.isArray(value) ? value : fallback;
}

function readObject(path, fallback) {
    const value = readData(path, fallback);
    return value && typeof value === 'object' && !Array.isArray(value) ? value : fallback;
}

function setText(selector, text) {
    const element = document.querySelector(selector);
    if (element) element.textContent = text;
}

function setImage(selector, src) {
    const element = document.querySelector(selector);
    if (element && src) element.src = src;
}

function setLines(selector, lines) {
    const element = document.querySelector(selector);
    if (!element || !Array.isArray(lines)) return;
    element.replaceChildren();
    lines.forEach((line, index) => {
        if (index > 0) element.appendChild(document.createElement('br'));
        element.appendChild(document.createTextNode(line));
    });
}

function renderIntroBrand() {
    const intro = readObject('intro', {});
    const brand = String(intro.brand || 'DYLANZ');
    const introBrand = document.querySelector('.intro-brand');
    const introMain = document.querySelector('.intro-main');

    if (introBrand && intro.ariaLabel) introBrand.setAttribute('aria-label', intro.ariaLabel);
    setText('.intro-small.top', intro.topLabel || 'Profile');
    setText('.intro-small.bottom', intro.bottomLabel || 'Personal Space');
    setText('.sub-text', intro.footer || 'DEV BY Dylanz');

    if (!introMain) return;
    introMain.setAttribute('aria-label', brand);
    introMain.replaceChildren();
    Array.from(brand).forEach(char => {
        const span = document.createElement('span');
        span.className = 'glow-letter';
        span.dataset.char = char;
        span.textContent = char;
        introMain.appendChild(span);
    });
}

function renderLocation() {
    const location = document.querySelector('.location');
    if (!location) return;
    location.replaceChildren();
    const icon = document.createElement('i');
    icon.className = 'fa-solid fa-location-dot';
    location.appendChild(icon);
    location.appendChild(document.createTextNode(' ' + readData('profile.location', 'Phú Thọ (Vĩnh Phúc cũ)')));
}

function renderZoomBio() {
    const bio = readObject('zoomBio', {});
    const list = document.querySelector('.zoom-bio-list');
    setText('.zoom-bio-title', bio.title || 'Lưu Duy Lâm');
    setText('.zoom-bio-subtitle', bio.subtitle || '@Dylanz | Developer & Creator');
    if (!list) return;
    list.replaceChildren();
    readArray('zoomBio.items', [
        { icon: "fa-solid fa-code", text: "Python, Node.js, C++, HTML/CSS" },
        { icon: "fa-solid fa-gamepad", text: "TFT, Wild Rift, Minecraft, league of legends" },
        { icon: "fa-solid fa-heart-pulse", text: "Calisthenics & Fitness" },
        { icon: "fa-solid fa-pen-nib", text: "Tản văn & Thơ" }
    ]).forEach(item => {
        const li = document.createElement('li');
        const icon = document.createElement('i');
        icon.className = item.icon || 'fa-solid fa-circle';
        li.appendChild(icon);
        li.appendChild(document.createTextNode(item.text || ''));
        list.appendChild(li);
    });
}

function renderSocials() {
    const socials = document.querySelector('.socials.example-2');
    if (!socials) return;
    socials.replaceChildren();
    readArray('socials', [
        { label: "Discord", type: "discord", url: "https://discord.gg/8XZ9zpR3V7", icon: "fab fa-discord" },
        { label: "Facebook", type: "facebook", url: "https://www.facebook.com/F.Duylam", icon: "fab fa-facebook-f" },
        { label: "TikTok", type: "tiktok", url: "https://www.tiktok.com/@ldlam_", icon: "fab fa-tiktok" },
        { label: "Gmail", type: "gmail", url: "https://mail.google.com/mail/?view=cm&fs=1&to=luuduylam29@gmail.com", icon: "fa-solid fa-envelope" },
        { label: "GitHub", type: "github", url: "https://github.com/newdylanz29-web", icon: "fab fa-github" }
    ]).forEach(social => {
        const item = document.createElement('li');
        const link = document.createElement('a');
        const fill = document.createElement('div');
        const icon = document.createElement('i');
        const tooltip = document.createElement('div');

        item.className = 'icon-content';
        link.href = social.url || '#';
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        link.setAttribute('aria-label', social.label || social.type || 'Social link');
        link.dataset.social = social.type || String(social.label || '').toLowerCase();
        link.className = 'hover-target';
        fill.className = 'filled';
        icon.className = social.icon || 'fa-solid fa-link';
        tooltip.className = 'tooltip';
        tooltip.textContent = social.label || social.type || 'Link';

        link.appendChild(fill);
        link.appendChild(icon);
        item.appendChild(link);
        item.appendChild(tooltip);
        socials.appendChild(item);
    });

    if (socials.parentElement !== document.body) {
        document.body.appendChild(socials);
    }
}

function relocateFloatingUi() {
    const secretButton = document.getElementById('secret-btn-trigger');
    const settingsButton = document.getElementById('dynamic-edit-toggle');
    const socials = document.querySelector('.socials.example-2');
    const viewCounter = document.getElementById('view-counter');
    const likeCounter = document.getElementById('like-counter');
    const profileCard = document.getElementById('profile-card');

    let dock = document.getElementById('corner-action-dock');
    if (!dock) {
        dock = document.createElement('div');
        dock.id = 'corner-action-dock';
        document.body.appendChild(dock);
    }

    let mobileBar = document.getElementById('mobile-top-bar');
    if (!mobileBar) {
        mobileBar = document.createElement('div');
        mobileBar.id = 'mobile-top-bar';
        mobileBar.innerHTML = '<div class="mobile-bar-left"></div><div class="mobile-bar-right"></div>';
        if (profileCard && profileCard.parentElement === document.body) {
            document.body.insertBefore(mobileBar, profileCard);
        } else {
            document.body.appendChild(mobileBar);
        }
    }

    const mobileLeft = mobileBar.querySelector('.mobile-bar-left');
    const mobileRight = mobileBar.querySelector('.mobile-bar-right');
    const mq = window.matchMedia('(max-width: 768px)');

    const syncLayout = () => {
        if (mq.matches) {
            if (viewCounter && viewCounter.parentElement !== mobileLeft) mobileLeft.appendChild(viewCounter);
            if (likeCounter && likeCounter.parentElement !== mobileLeft) mobileLeft.appendChild(likeCounter);
            if (secretButton && secretButton.parentElement !== mobileRight) mobileRight.appendChild(secretButton);
            if (settingsButton && settingsButton.parentElement !== mobileRight) mobileRight.appendChild(settingsButton);
            if (socials && profileCard && socials.previousElementSibling !== profileCard) {
                profileCard.insertAdjacentElement('afterend', socials);
            }
        } else {
            [settingsButton, secretButton].forEach(button => {
                if (button && button.parentElement !== dock) dock.appendChild(button);
            });
            if (viewCounter && viewCounter.parentElement !== document.body) document.body.appendChild(viewCounter);
            if (likeCounter && likeCounter.parentElement !== document.body) document.body.appendChild(likeCounter);
            if (socials && socials.parentElement !== document.body) document.body.appendChild(socials);
        }
    };

    syncLayout();
    if (!window.__holyfoxResponsiveBound) {
        window.__holyfoxResponsiveBound = true;
        if (mq.addEventListener) mq.addEventListener('change', syncLayout);
        else if (mq.addListener) mq.addListener(syncLayout);
    }
}

const discordStatusLabels = {
    online: 'Online',
    idle: 'Idle',
    dnd: 'Do not disturb',
    offline: 'Offline'
};

let discordRefreshTimer = null;
let discordActivityTimer = null;
let currentDiscordActivityStart = 0;

function setDiscordState(state) {
    const strip = document.getElementById('discord-strip');
    if (!strip) return;
    strip.classList.remove('loading', 'ready', 'needs-connect', 'error');
    strip.classList.add(state);
}

function setDiscordStatusDot(status) {
    const dot = document.getElementById('discord-status-dot');
    const safeStatus = ['online', 'idle', 'dnd', 'offline'].includes(status) ? status : 'offline';
    if (!dot) return;
    dot.classList.remove('online', 'idle', 'dnd', 'offline', 'mobile');
    dot.classList.add(safeStatus);
}

function getActivityStartMs(activity) {
    const value = activity?.timestamps?.start || activity?.timestamps?.startTime || activity?.start || activity?.created_at;
    const numeric = Number(value || 0);
    if (!Number.isFinite(numeric) || numeric <= 0) return 0;
    return numeric < 1000000000000 ? numeric * 1000 : numeric;
}

function formatElapsed(ms) {
    if (!ms) return '';
    const total = Math.max(0, Math.floor((Date.now() - ms) / 1000));
    const hours = Math.floor(total / 3600);
    const minutes = Math.floor((total % 3600) / 60);
    const seconds = total % 60;
    if (hours > 0) return `${hours}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
    return `${minutes}:${String(seconds).padStart(2, '0')}`;
}

function resolveDiscordActivityAsset(activity, value) {
    const asset = String(value || '').trim();
    if (!asset) return '';
    if (/^https?:\/\//i.test(asset)) return asset;

    // Extract original external URL if wrapped by Discord proxy (e.g. mp:external/.../https/domain.com/pic.png)
    if (asset.startsWith('mp:external/') || asset.startsWith('external/') || (asset.startsWith('mp:') && /\/https?\//i.test(asset))) {
        const match = asset.match(/\/https?\/(.+)$/i);
        if (match) {
            const isHttps = !asset.includes('/http/');
            return (isHttps ? 'https://' : 'http://') + match[1];
        }
    }

    if (asset.startsWith('mp:')) {
        const path = asset.slice(3);
        if (path.startsWith('attachments/')) return `https://cdn.discordapp.com/${path}`;
        return `https://media.discordapp.net/${path}`;
    }
    if (asset.startsWith('spotify:')) return `https://i.scdn.co/image/${asset.split(':').pop()}`;
    if (asset.startsWith('attachments/')) return `https://cdn.discordapp.com/${asset}`;
    if (asset.startsWith('external/')) return `https://media.discordapp.net/${asset}`;
    if (asset.startsWith('/')) return `https://media.discordapp.net${asset}`;

    const appId = activity?.application_id || activity?.applicationId;
    return appId ? `https://cdn.discordapp.com/app-assets/${appId}/${asset}.png` : '';
}

function getDiscordActivityAsset(activity, snakeKey, camelKey) {
    return activity?.assets?.[snakeKey] || activity?.assets?.[camelKey] || '';
}

function pickDiscordActivity(presence) {
    const activities = Array.isArray(presence?.activities) ? presence.activities : [];
    const spotify = presence?.spotify;
    if (spotify?.song) {
        return {
            source: 'spotify',
            label: 'Listening to Spotify',
            name: spotify.song,
            details: spotify.artist || '',
            state: spotify.album || '',
            start: getActivityStartMs({ timestamps: spotify.timestamps }),
            largeImage: spotify.album_art_url || '',
            largeText: spotify.album || 'Spotify',
            smallImage: readData('discord.spotifyIcon', 'https://open.spotifycdn.com/cdn/images/favicon32.b64ecc03.png'),
            smallText: 'Spotify'
        };
    }

    const priority = [0, 2, 3, 5, 1, 4];
    const usable = activities.filter(item => item && item.name && item.name !== 'Custom Status');
    const rank = (type) => {
        const index = priority.indexOf(type);
        return index === -1 ? 99 : index;
    };
    const activity = usable.sort((a, b) => rank(a.type) - rank(b.type))[0];
    if (!activity) return null;

    const labels = {
        0: 'Playing',
        1: 'Streaming',
        2: 'Listening to',
        3: 'Watching',
        4: 'Custom Status',
        5: 'Competing in'
    };
    const largeAsset = getDiscordActivityAsset(activity, 'large_image', 'largeImage');
    const smallAsset = getDiscordActivityAsset(activity, 'small_image', 'smallImage');

    return {
        source: 'activity',
        label: labels[activity.type] || 'Active in',
        name: activity.name || 'Activity',
        details: activity.details || '',
        state: activity.state || '',
        start: getActivityStartMs(activity),
        largeImage: resolveDiscordActivityAsset(activity, largeAsset) || activity.app_icon_url || '',
        largeText: activity.assets?.large_text || activity.assets?.largeText || activity.name || '',
        smallImage: resolveDiscordActivityAsset(activity, smallAsset),
        smallText: activity.assets?.small_text || activity.assets?.smallText || ''
    };
}

function updateDiscordActivityClock() {
    const time = document.getElementById('discord-activity-time');
    if (!time) return;
    const elapsed = formatElapsed(currentDiscordActivityStart);
    time.textContent = elapsed ? `Elapsed ${elapsed}` : '';
    time.hidden = !elapsed;
}

function renderDiscordActivity(presence) {
    const container = document.getElementById('discord-activity');
    const strip = document.getElementById('discord-strip');
    const corner = document.getElementById('discord-rpc-corner');
    if (!container) return;
    container.replaceChildren();
    if (corner) {
        corner.replaceChildren();
        corner.hidden = true;
    }
    strip?.classList.remove('has-rpc-art');

    const activity = pickDiscordActivity(presence);
    currentDiscordActivityStart = Number(activity?.start || 0);
    clearInterval(discordActivityTimer);

    if (!activity) {
        const line = document.createElement('div');
        line.className = 'discord-activity-line';
        line.textContent = 'No activity';
        container.appendChild(line);
        return;
    }

    const card = document.createElement('div');
    const copy = document.createElement('div');
    card.className = 'discord-activity-card';
    copy.className = 'discord-activity-copy';

    if (corner && (activity.largeImage || activity.smallImage)) {
        const mainImage = activity.largeImage || activity.smallImage;
        const overlayImage = activity.largeImage ? activity.smallImage : '';
        if (mainImage) {
            const large = document.createElement('img');
            large.className = 'discord-activity-large';
            large.src = mainImage;
            large.alt = activity.largeText || `${activity.name} activity image`;
            large.title = activity.largeText || activity.name;
            large.onerror = () => {
                corner.hidden = true;
                strip?.classList.remove('has-rpc-art');
            };
            large.onload = () => {
                large.style.opacity = '1';
                corner.hidden = false;
                strip?.classList.add('has-rpc-art');
            };
            corner.appendChild(large);
            corner.hidden = false;
            strip?.classList.add('has-rpc-art');
        }
        if (overlayImage) {
            const small = document.createElement('img');
            small.className = 'discord-activity-small';
            small.src = overlayImage;
            small.alt = activity.smallText || `${activity.name} small activity image`;
            small.title = activity.smallText || '';
            small.onerror = () => { small.style.opacity = '0'; };
            small.onload = () => { small.style.opacity = '1'; };
            corner.appendChild(small);
        }
    }

    const name = document.createElement('div');
    name.className = 'discord-activity-name';
    name.textContent = `${activity.label} ${activity.name}`;
    copy.appendChild(name);

    [activity.details, activity.state].filter(Boolean).forEach(text => {
        const line = document.createElement('div');
        line.className = 'discord-activity-line';
        line.textContent = text;
        copy.appendChild(line);
    });

    const time = document.createElement('div');
    time.className = 'discord-activity-time';
    time.id = 'discord-activity-time';
    copy.appendChild(time);
    card.appendChild(copy);
    container.appendChild(card);
    updateDiscordActivityClock();
    if (currentDiscordActivityStart) discordActivityTimer = setInterval(updateDiscordActivityClock, 1000);
}

function renderDiscordBadges(badges) {
    const container = document.getElementById('discord-badges');
    if (!container) return;
    container.replaceChildren();

    const liveBadges = Array.isArray(badges) ? badges : [];
    const liveAccountAge = liveBadges.find(item => item && item.id === 'account_age');
    const extraBadges = readArray('discord.extraBadges', []).map(item => {
        if (liveAccountAge && item && item.id === 'account_age') return liveAccountAge;
        return item;
    });
    const allBadges = [
        ...extraBadges,
        ...liveBadges
    ];
    const uniqueBadges = [];
    const seen = new Set();

    allBadges.forEach(item => {
        const badge = typeof item === 'string'
            ? { id: item.toLowerCase().replace(/\s+/g, '_'), label: item, icon: 'fa-solid fa-certificate', color: '#9aa6ff' }
            : item;
        const id = badge?.id || badge?.label;
        if (!id || seen.has(id)) return;
        seen.add(id);
        uniqueBadges.push(badge);
    });

    uniqueBadges.forEach(item => {
        const badge = document.createElement('span');
        const image = document.createElement('img');
        const icon = document.createElement('i');
        const label = document.createElement('span');
        badge.className = 'discord-badge';
        badge.title = item.label || item.id || 'Discord badge';
        if (item.imageUrl) {
            image.src = item.imageUrl;
            image.alt = item.label || item.id || 'Discord badge';
            badge.appendChild(image);
        } else {
            icon.className = item.icon || 'fa-solid fa-certificate';
            badge.appendChild(icon);
        }
        label.textContent = item.label || item.id || 'Badge';
        badge.appendChild(label);
        container.appendChild(badge);
    });
}

function renderDiscordProfile(payload) {
    const user = payload?.user || {};
    const presence = payload?.presence || null;
    const avatar = document.getElementById('discord-avatar');
    const decoration = document.getElementById('discord-decoration');
    const connect = document.getElementById('discord-connect');
    const displayName = user.displayName || user.globalName || user.username || 'Discord';
    const username = user.username ? `@${user.username}` : '@discord';
    const status = presence?.status || 'offline';
    const guildTag = user.primaryGuild?.tag || '';
    const guildBadgeUrl = user.primaryGuild?.badgeUrl || '';

    if (avatar && user.avatarUrl) avatar.src = user.avatarUrl;
    if (avatar) avatar.alt = `${displayName} Discord avatar`;

    const profileDecoration = document.getElementById('profile-avatar-decoration');
    const avatarWrapper = document.querySelector('#profile-card .avatar-wrapper');

    if (decoration) {
        if (user.decorationUrl) {
            decoration.src = user.decorationUrl;
            decoration.hidden = false;
        } else {
            decoration.hidden = true;
            decoration.removeAttribute('src');
        }
    }
    if (profileDecoration) {
        if (user.decorationUrl) {
            profileDecoration.src = user.decorationUrl;
            profileDecoration.hidden = false;
            avatarWrapper?.classList.add('has-discord-frame');
        } else {
            profileDecoration.hidden = true;
            profileDecoration.removeAttribute('src');
            avatarWrapper?.classList.remove('has-discord-frame');
        }
    }

    setText('#discord-name', displayName);
    setText('#discord-username', username);
    renderDiscordActivity(presence);
    setDiscordStatusDot(status);
    if (presence?.activeOnMobile && status !== 'offline') {
        const dot = document.getElementById('discord-status-dot');
        dot?.classList.add('mobile');
    }
    renderDiscordBadges(user.badges);

    const tag = document.getElementById('discord-guild-tag');
    if (tag) {
        tag.replaceChildren();
        if (guildTag) {
            if (guildBadgeUrl) {
                const badge = document.createElement('img');
                badge.src = guildBadgeUrl;
                badge.alt = `${guildTag} tag badge`;
                tag.appendChild(badge);
            }
            tag.appendChild(document.createTextNode(guildTag));
        }
        tag.classList.toggle('show', Boolean(guildTag));
    }

    if (connect) connect.hidden = true;
    setDiscordState('ready');
}

function renderDiscordConnect(message, state = 'needs-connect') {
    const config = readObject('discord', {});
    const connect = document.getElementById('discord-connect');
    const avatar = document.getElementById('discord-avatar');
    const decoration = document.getElementById('discord-decoration');
    setText('#discord-name', 'Discord');
    setText('#discord-username', message || 'Connect Discord to sync profile');
    renderDiscordActivity(null);
    clearInterval(discordActivityTimer);
    setDiscordStatusDot('offline');
    renderDiscordBadges([]);

    const tag = document.getElementById('discord-guild-tag');
    if (tag) {
        tag.replaceChildren();
        tag.classList.remove('show');
    }
    if (avatar) avatar.removeAttribute('src');
    const profileDecoration = document.getElementById('profile-avatar-decoration');
    const avatarWrapper = document.querySelector('#profile-card .avatar-wrapper');
    if (decoration) {
        decoration.hidden = true;
        decoration.removeAttribute('src');
    }
    if (profileDecoration) {
        profileDecoration.hidden = true;
        profileDecoration.removeAttribute('src');
        avatarWrapper?.classList.remove('has-discord-frame');
    }

    if (connect) {
        connect.href = config.loginEndpoint || '/api/discord/login';
        connect.hidden = config.showConnectButton === false;
    }
    setDiscordState(state);
}

async function loadDiscordProfile(showLoading = false) {
    const config = readObject('discord', {
        enabled: true,
        profileEndpoint: '/api/discord/profile',
        loginEndpoint: '/api/discord/login',
        refreshMs: 60000,
        showConnectButton: true
    });
    const strip = document.getElementById('discord-strip');
    if (!strip) return;

    if (config.enabled === false) {
        strip.style.display = 'none';
        return;
    }

    if (showLoading) setDiscordState('loading');

    try {
        const response = await fetch(config.profileEndpoint || '/api/discord/profile', {
            cache: 'no-store',
            headers: { Accept: 'application/json' }
        });
        const payload = await response.json().catch(() => ({}));

        if (!response.ok || payload.connected === false) {
            renderDiscordConnect('Discord is not connected yet.', response.status >= 500 ? 'error' : 'needs-connect');
            return;
        }

        renderDiscordProfile(payload);
    } catch {
        renderDiscordConnect('Discord data is temporarily offline.', 'error');
    }
}

function initDiscordProfile() {
    const config = readObject('discord', {
        enabled: true,
        refreshMs: 60000
    });
    if (config.enabled === false) return;

    loadDiscordProfile(true);
    const refreshMs = Math.max(Number(config.refreshMs || 60000), 30000);
    if (discordRefreshTimer) clearInterval(discordRefreshTimer);
    discordRefreshTimer = setInterval(() => loadDiscordProfile(false), refreshMs);
}

let activateAnimatedBackground = () => {};
let currentBackgroundMediaConfig = null;

function isLightBackgroundMode() {
    try {
        const saved = JSON.parse(localStorage.getItem('holyfox-effect-settings-v2') || '{}');
        return saved?.lightBackground === true;
    } catch {
        return false;
    }
}

function setupBackgroundMedia({ background, backgroundOptimized, backgroundPoster, backgroundVideo }) {
    const bgLayer = document.getElementById('bg-layer');
    const bgVideo = document.getElementById('bg-video');
    if (!bgLayer) return;
    currentBackgroundMediaConfig = { background, backgroundOptimized, backgroundPoster, backgroundVideo };

    const poster = backgroundPoster || background || 'background.gif';
    const animated = background || backgroundOptimized || 'background.gif';
    const saveData = navigator.connection && navigator.connection.saveData;
    const reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const mobileViewport = window.innerWidth < 768;
    const lightBackground = isLightBackgroundMode();
    let activated = false;

    bgLayer.style.backgroundImage = `url('${poster}')`;
    if (bgVideo) {
        bgVideo.classList.remove('active');
        bgVideo.removeAttribute('src');
        bgVideo.load();
    }

    activateAnimatedBackground = () => {
        if (activated || lightBackground || saveData || reducedMotion || mobileViewport) return;
        activated = true;

        if (backgroundVideo && bgVideo) {
            bgVideo.poster = poster;
            bgVideo.src = backgroundVideo;
            bgVideo.load();
            bgVideo.addEventListener('canplay', () => {
                bgVideo.classList.add('active');
                bgVideo.play().catch(() => {});
            }, { once: true });
            return;
        }

        if (!animated || animated === poster) return;
        const image = new Image();
        image.onload = () => {
            bgLayer.style.backgroundImage = `url('${animated}'), url('${poster}')`;
        };
        image.onerror = () => {
            if (!background || background === animated) return;
            const fallback = new Image();
            fallback.onload = () => {
                bgLayer.style.backgroundImage = `url('${background}'), url('${poster}')`;
            };
            fallback.src = background;
        };
        image.src = animated;
    };
}

let tabTitleTimer = null;

function applyRoundedFavicon(src) {
    const favicon = document.querySelector('link[rel="icon"]');
    if (!favicon || !src) return;
    favicon.href = src;
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
        try {
            const size = 64;
            const radius = 20;
            const canvas = document.createElement('canvas');
            canvas.width = size;
            canvas.height = size;
            const ctx = canvas.getContext('2d');
            if (!ctx) return;

            ctx.beginPath();
            ctx.moveTo(radius, 0);
            ctx.lineTo(size - radius, 0);
            ctx.quadraticCurveTo(size, 0, size, radius);
            ctx.lineTo(size, size - radius);
            ctx.quadraticCurveTo(size, size, size - radius, size);
            ctx.lineTo(radius, size);
            ctx.quadraticCurveTo(0, size, 0, size - radius);
            ctx.lineTo(0, radius);
            ctx.quadraticCurveTo(0, 0, radius, 0);
            ctx.closePath();
            ctx.clip();

            const minSide = Math.min(img.width, img.height);
            const sx = (img.width - minSide) / 2;
            const sy = (img.height - minSide) / 2;
            ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);
            favicon.href = canvas.toDataURL('image/png');
        } catch {}
    };
    img.src = src;
}

function initAnimatedTabTitle(rawTitle) {
    const baseTitle = String(rawTitle || 'Profile | Dev by Duylam | ඞ | ');
    document.title = baseTitle;
    clearInterval(tabTitleTimer);
    if (readData('document.titleMarquee', true) === false) return;

    const chars = Array.from(baseTitle);
    if (chars.length <= 1) return;
    const speedMs = Math.max(120, Number(readData('document.titleSpeedMs', 260)) || 260);
    tabTitleTimer = setInterval(() => {
        // Left-to-right marquee: move the trailing character to the front so text scrolls left -> right.
        chars.unshift(chars.pop());
        document.title = chars.join('');
    }, speedMs);
}

function applyProfileData() {
    const firstSong = readArray('songs', [{ img: 'musicpt/musicpt.png' }])[0];
    const background = readData('document.background', 'background.gif');
    const backgroundOptimized = readData('document.backgroundOptimized', '');
    const backgroundPoster = readData('document.backgroundPoster', 'background-poster.webp');
    const backgroundVideo = readData('document.backgroundVideo', '');

    initAnimatedTabTitle(readData('document.title', 'Profile | Dev by Duylam | ඞ | '));
    applyRoundedFavicon(readData('document.icon', 'avt.png'));
    setupBackgroundMedia({ background, backgroundOptimized, backgroundPoster, backgroundVideo });

    renderIntroBrand();
    renderZoomBio();
    renderLocation();
    renderSocials();
    relocateFloatingUi();

    setImage('.avatar', readData('profile.avatar', 'avt.png'));
    setImage('#zoom-clone', readData('profile.avatar', 'avt.png'));
    setImage('#disk-img', firstSong ? firstSong.img : 'musicpt/musicpt.png');
    setText('.avatar-hover-bubble', readData('profile.avatarHint', 'Click thử xem! ✨'));
    setLines('#intro-text', readArray('profile.introLines', [
        "Yo, xin chào! Tôi là Dylanz tên đầy đủ là Lưu Duy Lâm, đây là profile tôi tự tạo. Tôi đã học các ngôn ngữ lập trình Python, Java, C++.... mới đây thêm HTML và bây giờ tôi đang cố học thêm... Tiếng Anh =)))",
        "Dưới đây là các contact methods của tôi 😉:"
    ]));
    setText('.artist-name', readData('profile.artistLabel', 'Dev by me'));
    setText('#secret-modal .secret-title', readData('secret.modalTitle', 'RESTRICTED AREA'));
    setText('#secret-modal .secret-subtitle', readData('secret.modalSubtitle', 'Xem bạn có xứng đáng để xem phần chìm của tôi không nhé.'));
    setText('#secret-btn-trigger .button-text span:first-child', readData('secret.buttonEyebrow', 'Restricted'));
    setText('#secret-btn-trigger .button-text span:last-child', readData('secret.buttonLabel', 'Area'));
}

const profileEffectTimers = [];
let profileEffectPlaying = false;

function stopProfileCardEffect() {
    while (profileEffectTimers.length) clearTimeout(profileEffectTimers.pop());
    profileEffectPlaying = false;
    const container = document.getElementById('profile-card-effect');
    if (container) container.replaceChildren();
}

function playProfileCardEffect(forceRestart = false) {
    const container = document.getElementById('profile-card-effect');
    const cfg = readObject('discord.profileEffect', null);
    if (!container) return;
    if (!cfg || cfg.enabled === false || !isEffectEnabled('profileEffect')) {
        stopProfileCardEffect();
        return;
    }
    if (profileEffectPlaying && !forceRestart) return;
    stopProfileCardEffect();
    profileEffectPlaying = true;

    const layers = Array.isArray(cfg.layers) ? cfg.layers : [];
    const schedule = (fn, ms) => {
        const id = setTimeout(fn, ms);
        profileEffectTimers.push(id);
        return id;
    };

    layers.forEach((layer, idx) => {
        if (!layer?.src) return;
        const targetOpacity = String(layer.opacity ?? 0.88);
        const startMs = Math.max(0, Number(layer.startMs || 0));
        const durationMs = Math.max(0, Number(layer.durationMs || 0));
        const loopDelayMs = Math.max(0, Number(layer.loopDelayMs || 0));
        const shouldLoop = layer.loop !== false;

        const img = document.createElement('img');
        img.className = 'profile-card-effect-layer';
        img.alt = '';
        img.style.zIndex = String(layer.zIndex || (100 + idx));
        img.style.opacity = '0';
        container.appendChild(img);

        const startLayer = () => {
            if (!profileEffectPlaying) return;
            img.src = '';
            img.src = layer.src;
            img.style.opacity = targetOpacity;

            if (!shouldLoop && durationMs > 0) {
                schedule(() => {
                    img.style.opacity = '0';
                }, durationMs);
            } else if (shouldLoop && loopDelayMs > 0 && durationMs > 0) {
                schedule(() => {
                    img.style.opacity = '0';
                    schedule(startLayer, loopDelayMs);
                }, durationMs);
            }
        };

        if (startMs > 0) schedule(startLayer, startMs);
        else startLayer();
    });
}

applyProfileData();

const VISITOR_STORAGE_KEY = 'holyfox-visitor-id-v1';

function getClientVisitorId() {
    try {
        let id = localStorage.getItem(VISITOR_STORAGE_KEY) || '';
        if (/^[a-zA-Z0-9_-]{16,64}$/.test(id)) return id;
        const bytes = new Uint8Array(16);
        crypto.getRandomValues(bytes);
        id = Array.from(bytes, b => b.toString(16).padStart(2, '0')).join('');
        localStorage.setItem(VISITOR_STORAGE_KEY, id);
        return id;
    } catch {
        return '';
    }
}

function syncClientVisitorId(id) {
    if (!id || !/^[a-zA-Z0-9_-]{16,64}$/.test(String(id))) return;
    try {
        localStorage.setItem(VISITOR_STORAGE_KEY, String(id));
    } catch {}
}

function visitorHeaders() {
    const headers = { Accept: 'application/json' };
    const vid = getClientVisitorId();
    if (vid) headers['X-Visitor-Id'] = vid;
    return headers;
}

async function initViewCounter() {
    const config = readObject('viewCounter', {
        enabled: true,
        endpoint: '/api/view',
        label: 'Lượt xem duy nhất'
    });
    const counter = document.getElementById('view-counter');
    const countEl = document.getElementById('view-count');
    if (!counter || !countEl || config.enabled === false) {
        if (counter) counter.style.display = 'none';
        return;
    }

    counter.title = config.label || 'Lượt xem duy nhất';
    try {
        const response = await fetch(config.endpoint, {
            method: 'POST',
            cache: 'no-store',
            credentials: 'same-origin',
            headers: visitorHeaders()
        });
        if (!response.ok) throw new Error('View counter request failed');
        const payload = await response.json();
        syncClientVisitorId(payload.visitorId);
        const views = Number(payload.views);
        if (!Number.isFinite(views)) throw new Error('Invalid view counter response');
        countEl.textContent = views.toLocaleString('vi-VN');
        counter.classList.remove('loading', 'offline');
    } catch (error) {
        countEl.textContent = '--';
        counter.classList.remove('loading');
        counter.classList.add('offline');
    }
}

initViewCounter();

async function initLikeCounter() {
    const config = readObject('likeButton', {
        enabled: true,
        endpoint: '/api/like',
        label: 'Like'
    });
    const button = document.getElementById('like-counter');
    const countEl = document.getElementById('like-count');
    if (!button || !countEl || config.enabled === false) {
        if (button) button.style.display = 'none';
        return;
    }

    button.title = config.label || 'Like';

    const applyLikePayload = (payload) => {
        syncClientVisitorId(payload.visitorId);
        const likes = Number(payload.likes);
        countEl.textContent = Number.isFinite(likes) ? likes.toLocaleString('vi-VN') : '--';
        button.classList.toggle('liked', Boolean(payload.liked));
        button.classList.remove('loading', 'offline');
    };

    try {
        const response = await fetch(config.endpoint || '/api/like', {
            method: 'GET',
            cache: 'no-store',
            credentials: 'same-origin',
            headers: visitorHeaders()
        });
        if (!response.ok) throw new Error('Like state failed');
        applyLikePayload(await response.json());
    } catch {
        countEl.textContent = '--';
        button.classList.remove('loading');
        button.classList.add('offline');
    }

    button.addEventListener('click', async () => {
        if (button.classList.contains('liked')) return;
        button.classList.add('loading');
        try {
            const response = await fetch(config.endpoint || '/api/like', {
                method: 'POST',
                cache: 'no-store',
                credentials: 'same-origin',
                headers: visitorHeaders()
            });
            if (!response.ok) throw new Error('Like failed');
            applyLikePayload(await response.json());
        } catch {
            button.classList.remove('loading');
            button.classList.add('offline');
        }
    });
}

initLikeCounter();
initDiscordProfile();

const EFFECT_STORAGE_KEY = 'holyfox-effect-settings-v2';
const defaultPetSettings = {
    oneko: true,
    yasuo: true,
    mordekaiser: true,
    snowman: true,
    ufo: true,
    gojo: false,
    itadori: false
};
const petSettingsItems = [
    { id: 'oneko', label: '🐱 Neko' },
    { id: 'yasuo', label: '🌪️ Yasuo' },
    { id: 'mordekaiser', label: '💥 Mordekaiser' },
    { id: 'snowman', label: '❄️ Snowman' },
    { id: 'ufo', label: '🛸 UFO' },
    { id: 'gojo', label: '🟣 Gojo' },
    { id: 'itadori', label: '⚡ Itadori' }
];
const defaultEffectSettings = {
    weather: 'snow',
    christmasTheme: true,
    frostGlass: true,
    profileEffect: true,
    cardPet: true,
    aurora: true,
    lightning: true,
    particles: true,
    oneko: true,
    pets: { ...defaultPetSettings },
    lightBackground: false,
    typing: true,
    musicAnimations: true,
    introAnimations: true,
    letterAnimations: true
};
const effectBodyClasses = {
    aurora: 'fx-aurora-off',
    lightning: 'fx-lightning-off',
    particles: 'fx-particles-off',
    oneko: 'fx-oneko-off',
    typing: 'fx-typing-off',
    musicAnimations: 'fx-music-animations-off',
    introAnimations: 'fx-intro-animations-off',
    letterAnimations: 'fx-letter-animations-off',
    frostGlass: 'fx-frost-off',
    profileEffect: 'fx-profile-effect-off',
    cardPet: 'fx-card-pet-off'
};
const effectSettingsItems = readArray('effects.settings', [
    { key: 'christmasTheme', label: 'Chủ đề Giáng sinh' },
    { key: 'frostGlass', label: 'Kính mờ sương (lau được)' },
    { key: 'profileEffect', label: 'Hiệu ứng hồ sơ Làng Chài' },
    { key: 'aurora', label: 'Aurora nền' },
    { key: 'lightning', label: 'Sấm chớp' },
    { key: 'particles', label: 'Hiệu ứng khi click' },
    { key: 'lightBackground', label: 'Ảnh nền nhẹ' },
    { key: 'typing', label: 'Gõ chữ tên' },
    { key: 'musicAnimations', label: 'Animation nhạc' },
    { key: 'introAnimations', label: 'Animation màn mở đầu' },
    { key: 'letterAnimations', label: 'Animation bức thư bí mật' }
]);

function loadEffectSettings() {
    try {
        const saved = JSON.parse(localStorage.getItem(EFFECT_STORAGE_KEY) || '{}');
        if (saved && typeof saved === 'object') {
            const mergedPets = {
                ...defaultPetSettings,
                ...(saved.pets && typeof saved.pets === 'object' ? saved.pets : {})
            };
            // Preserve legacy oneko preference if migrating from older saved settings
            if ((!saved.pets || !Object.prototype.hasOwnProperty.call(saved.pets, 'oneko')) && typeof saved.oneko === 'boolean') {
                mergedPets.oneko = saved.oneko;
            }
            const merged = { ...defaultEffectSettings, ...saved, pets: mergedPets, oneko: mergedPets.oneko !== false };
            if (!['snow', 'rain', 'off'].includes(merged.weather)) merged.weather = 'snow';
            return merged;
        }
    } catch (error) {}
    return { ...defaultEffectSettings, pets: { ...defaultPetSettings } };
}

let effectSettings = loadEffectSettings();
window.effectSettings = effectSettings;

function isPetEnabled(petId) {
    if (!effectSettings.pets || typeof effectSettings.pets !== 'object') {
        effectSettings.pets = { ...defaultPetSettings };
    }
    return effectSettings.pets[petId] !== false;
}

function getWeatherMode() {
    const mode = effectSettings.weather;
    return ['snow', 'rain', 'off'].includes(mode) ? mode : 'snow';
}

function isEffectEnabled(key) {
    if (key === 'rain') return getWeatherMode() === 'rain';
    if (key === 'snow') return getWeatherMode() === 'snow';
    if (key === 'oneko') return isPetEnabled('oneko');
    if (key === 'cardPet') {
        return petSettingsItems.some(item => item.id !== 'oneko' && isPetEnabled(item.id));
    }
    return effectSettings[key] !== false;
}

function saveEffectSettings() {
    try {
        localStorage.setItem(EFFECT_STORAGE_KEY, JSON.stringify(effectSettings));
    } catch (error) {}
}

function clearEffectCanvas(id) {
    const canvas = document.getElementById(id);
    const ctx = canvas && canvas.getContext ? canvas.getContext('2d') : null;
    if (canvas && ctx) ctx.clearRect(0, 0, canvas.width, canvas.height);
}

function initChristmasLights() {
    const host = document.getElementById('xmas-lights');
    if (!host || host.childElementCount > 0) return;
    const count = window.innerWidth < 768 ? 12 : 22;
    const colors = ['gold', 'red', 'green', 'ice'];
    for (let i = 0; i < count; i++) {
        const bulb = document.createElement('span');
        bulb.className = `xmas-bulb xmas-${colors[i % colors.length]}`;
        bulb.style.setProperty('--twinkle-delay', `${(i * 0.27) % 2.4}s`);
        host.appendChild(bulb);
    }
}

let startFrostCondensation = () => {};
let syncInteractivePetsVisibility = () => {};

function applyEffectSettings() {
    effectSettings.oneko = isPetEnabled('oneko');
    effectSettings.cardPet = isEffectEnabled('cardPet');
    window.effectSettings = effectSettings;
    Object.entries(effectBodyClasses).forEach(([key, className]) => {
        document.body.classList.toggle(className, !isEffectEnabled(key));
    });
    document.body.classList.toggle('fx-rain-off', getWeatherMode() === 'off');
    document.body.classList.toggle('theme-christmas', isEffectEnabled('christmasTheme'));
    document.body.classList.toggle('fx-light-background-on', isEffectEnabled('lightBackground'));
    if (isEffectEnabled('christmasTheme')) initChristmasLights();
    if (currentBackgroundMediaConfig) {
        setupBackgroundMedia(currentBackgroundMediaConfig);
        if (!isEffectEnabled('lightBackground') && document.body.classList.contains('profile-ready')) activateAnimatedBackground();
    }
    if (getWeatherMode() === 'off') clearEffectCanvas('rain-canvas');
    if (!isEffectEnabled('aurora')) clearEffectCanvas('aurora-canvas');
    if (!isEffectEnabled('lightning')) clearEffectCanvas('lightning-canvas');
    if (!isEffectEnabled('particles')) clearEffectCanvas('particle-canvas');
    if (!isEffectEnabled('frostGlass')) clearEffectCanvas('frost-canvas');
    else if (document.body.classList.contains('profile-ready')) startFrostCondensation(false);
    if (!isEffectEnabled('profileEffect')) stopProfileCardEffect();
    else if (document.body.classList.contains('profile-ready')) playProfileCardEffect(false);
    const bubble = document.getElementById('oneko-bubble');
    if (!isEffectEnabled('oneko') && bubble) bubble.classList.remove('show');
    syncInteractivePetsVisibility();
}

function renderEffectSettingsPanel() {
    const list = document.getElementById('effects-settings-list');
    if (!list) return;
    list.replaceChildren();

    const weatherRow = document.createElement('div');
    weatherRow.className = 'weather-selector-row';
    weatherRow.innerHTML = `
        <span class="weather-selector-label">Thời tiết nền</span>
        <div class="weather-segmented" role="group" aria-label="Chọn hiệu ứng thời tiết">
            <button type="button" class="weather-opt hover-target" data-weather="snow">❄️ Tuyết</button>
            <button type="button" class="weather-opt hover-target" data-weather="rain">🌧️ Mưa</button>
            <button type="button" class="weather-opt hover-target" data-weather="off">Tắt</button>
        </div>
    `;
    const syncWeatherButtons = () => {
        const current = getWeatherMode();
        weatherRow.querySelectorAll('.weather-opt').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.weather === current);
        });
    };
    weatherRow.querySelectorAll('.weather-opt').forEach(btn => {
        btn.addEventListener('click', () => {
            effectSettings.weather = btn.dataset.weather;
            saveEffectSettings();
            applyEffectSettings();
            syncWeatherButtons();
            const status = document.getElementById('effects-settings-status');
            const labelMap = { snow: 'Đã chuyển sang hiệu ứng bông tuyết mùa đông.', rain: 'Đã chuyển sang hiệu ứng mưa.', off: 'Đã tắt hiệu ứng thời tiết.' };
            if (status) status.textContent = labelMap[effectSettings.weather] || '';
        });
    });
    syncWeatherButtons();
    list.appendChild(weatherRow);

    const petSection = document.createElement('div');
    petSection.className = 'pet-settings-section';
    petSection.innerHTML = `
        <div class="pet-settings-head">
            <span class="pet-settings-title">Bật / Tắt Pet</span>
            <div class="pet-bulk-actions">
                <button type="button" class="pet-bulk-btn hover-target" data-pet-bulk="all-on">Bật hết</button>
                <button type="button" class="pet-bulk-btn hover-target" data-pet-bulk="all-off">Tắt hết</button>
            </div>
        </div>
        <div class="pet-toggle-grid"></div>
    `;
    const petGrid = petSection.querySelector('.pet-toggle-grid');
    const petInputs = [];
    petSettingsItems.forEach(item => {
        const label = document.createElement('label');
        const text = document.createElement('span');
        const input = document.createElement('input');
        const switchEl = document.createElement('span');

        label.className = 'effect-toggle pet-toggle-item hover-target';
        text.textContent = item.label;
        input.type = 'checkbox';
        input.checked = isPetEnabled(item.id);
        input.dataset.petId = item.id;
        switchEl.className = 'effect-switch';

        input.addEventListener('change', () => {
            effectSettings.pets[item.id] = input.checked;
            saveEffectSettings();
            applyEffectSettings();
            const status = document.getElementById('effects-settings-status');
            if (status) status.textContent = `${item.label}: ${input.checked ? 'Đã bật' : 'Đã tắt'}.`;
        });

        label.append(text, input, switchEl);
        petGrid.appendChild(label);
        petInputs.push({ id: item.id, input });
    });

    petSection.querySelectorAll('.pet-bulk-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const enableAll = btn.dataset.petBulk === 'all-on';
            petInputs.forEach(({ id, input }) => {
                effectSettings.pets[id] = enableAll;
                input.checked = enableAll;
            });
            saveEffectSettings();
            applyEffectSettings();
            const status = document.getElementById('effects-settings-status');
            if (status) status.textContent = enableAll ? 'Đã bật tất cả pet.' : 'Đã tắt tất cả pet.';
        });
    });
    list.appendChild(petSection);

    effectSettingsItems.forEach(item => {
        const key = item.key;
        if (!key || key === 'cardPet' || key === 'oneko' || !Object.prototype.hasOwnProperty.call(defaultEffectSettings, key)) return;

        const label = document.createElement('label');
        const text = document.createElement('span');
        const input = document.createElement('input');
        const switchEl = document.createElement('span');

        label.className = 'effect-toggle hover-target';
        text.textContent = item.label || key;
        input.type = 'checkbox';
        input.checked = isEffectEnabled(key);
        input.dataset.effect = key;
        switchEl.className = 'effect-switch';

        input.addEventListener('change', () => {
            effectSettings[key] = input.checked;
            saveEffectSettings();
            applyEffectSettings();
            const status = document.getElementById('effects-settings-status');
            if (status) status.textContent = input.checked ? 'Đã bật hiệu ứng.' : 'Đã tắt hiệu ứng.';
        });

        label.append(text, input, switchEl);
        list.appendChild(label);
    });
}

function initEffectSettingsPanel() {
    const toggle = document.getElementById('dynamic-edit-toggle');
    const panel = document.getElementById('dynamic-panel');
    const closeBtn = document.getElementById('dynamic-close');
    const resetBtn = document.getElementById('effects-reset');

    if (!toggle || !panel) return;

    const openPanel = () => {
        renderEffectSettingsPanel();
        panel.classList.add('open');
        panel.setAttribute('aria-hidden', 'false');
    };
    const closePanel = () => {
        panel.classList.remove('open');
        panel.setAttribute('aria-hidden', 'true');
    };

    toggle.addEventListener('click', (event) => {
        event.stopPropagation();
        panel.classList.contains('open') ? closePanel() : openPanel();
    });
    closeBtn && closeBtn.addEventListener('click', closePanel);
    panel.addEventListener('click', (event) => {
        if (event.target === panel) closePanel();
    });
    resetBtn && resetBtn.addEventListener('click', () => {
        effectSettings = { ...defaultEffectSettings, pets: { ...defaultPetSettings } };
        saveEffectSettings();
        applyEffectSettings();
        renderEffectSettingsPanel();
        const status = document.getElementById('effects-settings-status');
        if (status) status.textContent = 'Đã đặt lại hiệu ứng và pet mặc định.';
    });
    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape' && panel.classList.contains('open')) closePanel();
    });

    applyEffectSettings();
}

initEffectSettingsPanel();

const secretLetterConfig = {
    title: 'ACCESS GRANTED',
    subtitle: 'Phong thư được dựng bằng code',
    codeLines: [
        "const nguoiMoDuocThu = 'bạn';",
        "const loiCamOn = 'cảm ơn vì đã đi tới tận đây';",
        "const secret = await fetch('/api/secret-link');",
        "if (heart.isTrusted(nguoiMoDuocThu)) {",
        "    paper.slideOut();",
        "    openHiddenLink(secret);",
        "}"
    ],
    envelopeTokens: [
        "to: trusted.visitor",
        "from: hidden.server",
        "await secret.link()",
        "if (open) slide()",
        "return heart;",
        "=> thankYou",
        "</>",
        "0xLOVE",
        "paper.push()",
        "class Letter {}",
        "secret.link()",
        "try { believe(); }",
        "openHiddenLink()",
        "while(true) remember();",
        "export default you",
        "Promise.resolve(us)"
    ],
    paperTitle: 'Cảm ơn bạn',
    paperLines: [
        'Cảm ơn vì đã trả lời đúng cả 5 câu.',
        'Tờ giấy này chỉ hiện ra cho người thật sự mở được phần bí mật.',
        'Đường link bên dưới được lấy từ server nên không nằm lộ trong mã của trang.'
    ],
    paperHint: 'Bấm vào phong thư để kéo tờ giấy ra.',
    linkLabel: 'Mở đường link bí mật',
    namePrompt: 'Nhập tên của bạn để nhận thư',
    namePlaceholder: 'Tên của bạn',
    nameRequiredMessage: 'Nhập tên đã nhé.',
    unlockEndpoint: '/api/secret-unlock',
    linkEndpoint: '/api/secret-link',
    ...readObject('secretLetter', {})
};
let secretLinkLoaded = false;
let secretLinkUrl = '';
let secretLinkLabel = '';
let secretVisitorName = '';
let secretAwaitingName = false;

function secretNameForLetter() {
    return (secretVisitorName || 'bạn').trim();
}

function personalizeSecretText(text) {
    return String(text || '').replaceAll('{name}', secretNameForLetter());
}

function getSecretLinkEndpoint() {
    return secretLetterConfig.linkEndpoint || '/api/secret-link';
}

function prepareSecretLinkButton() {
    const link = document.getElementById('secret-link-btn');
    if (!link) return null;
    secretLinkUrl = getSecretLinkEndpoint();
    link.href = secretLinkUrl;
    link.hidden = false;
    return link;
}

function renderSecretLetter() {
    setText('#code-letter-kicker', secretLetterConfig.title || 'ACCESS GRANTED');
    setText('#code-letter-title', secretLetterConfig.subtitle || 'Phong thư được dựng bằng code');
    setText('#code-letter-hint', secretLetterConfig.paperHint || 'Bấm vào phong thư để kéo tờ giấy ra.');
    const rawPaperTitle = secretLetterConfig.paperTitle || 'Cảm ơn {name}';
    const paperTitle = rawPaperTitle.includes('{name}')
        ? personalizeSecretText(rawPaperTitle)
        : `Cảm ơn ${secretNameForLetter()}`;
    setText('#paper-letter-title', paperTitle);

    const codePattern = document.getElementById('code-envelope-pattern');
    if (codePattern) {
        codePattern.replaceChildren();
        const fallbackTokens = secretLetterConfig.envelopeTokens || secretLetterConfig.codeLines;
        readArray('secretLetter.envelopeTokens', fallbackTokens).slice(0, 3).forEach(line => {
            const span = document.createElement('span');
            span.className = 'line';
            span.textContent = line;
            codePattern.appendChild(span);
        });
        while (codePattern.children.length < 3) {
            const span = document.createElement('span');
            span.className = 'line';
            codePattern.appendChild(span);
        }
    }

    const paperBody = document.getElementById('paper-letter-body');
    if (paperBody) {
        paperBody.replaceChildren();
        const paperLines = readArray('secretLetter.paperLines', secretLetterConfig.paperLines);
        if (!paperLines.some(line => String(line).includes('{name}'))) {
            const intro = document.createElement('p');
            intro.textContent = `Cảm ơn ${secretNameForLetter()} vì đã trả lời đúng cả 5 câu.`;
            paperBody.appendChild(intro);
        }
        paperLines.forEach(line => {
            const p = document.createElement('p');
            p.textContent = personalizeSecretText(line);
            paperBody.appendChild(p);
        });
    }

    const linkText = document.querySelector('#secret-link-btn span');
    if (linkText) linkText.textContent = secretLetterConfig.linkLabel || 'Mở đường link bí mật';
}

async function unlockSecretOnServer() {
    const response = await fetch(secretLetterConfig.unlockEndpoint || '/api/secret-unlock', {
        method: 'POST',
        cache: 'no-store',
        credentials: 'same-origin',
        headers: {
            'Accept': 'application/json',
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({ answers: secretAnswers, visitorName: secretVisitorName })
    });
    if (!response.ok) throw new Error('Secret server unlock failed');
    const payload = await response.json();
    if (!payload || payload.unlocked !== true) throw new Error('Secret server unlock rejected');
    return payload;
}

function openSecretLetter() {
    renderSecretLetter();
    closeZoom();
    const modal = document.getElementById('secret-modal');
    const stage = document.getElementById('secret-letter-stage');
    const link = document.getElementById('secret-link-btn');
    const status = document.getElementById('secret-link-status');

    if (modal) modal.style.display = 'none';
    if (link) {
        link.hidden = true;
        link.href = getSecretLinkEndpoint();
    }
    if (status) status.textContent = '';
    secretLinkLoaded = false;
    secretLinkUrl = '';
    secretLinkLabel = '';

    if (stage) {
        stage.classList.add('open');
        stage.classList.remove('opened');
        stage.setAttribute('aria-hidden', 'false');
    }
}

async function loadSecretLink(popupWindow = null) {
    if (secretLinkLoaded) {
        if (popupWindow && secretLinkUrl) popupWindow.location.href = secretLinkUrl;
        return secretLinkUrl;
    }
    const link = prepareSecretLinkButton();
    const status = document.getElementById('secret-link-status');
    if (!link) return;

    if (status) status.textContent = 'Đang lấy link bí mật...';
    try {
        const response = await fetch(secretLetterConfig.linkEndpoint || '/api/secret-link', {
            method: 'POST',
            cache: 'no-store',
            credentials: 'same-origin',
            headers: { 'Accept': 'application/json' }
        });
        if (!response.ok) throw new Error('Secret link request failed');
        const payload = await response.json();
        if (!payload || !payload.url) throw new Error('Secret link is empty');
        secretLinkUrl = payload.openUrl || getSecretLinkEndpoint();
        secretLinkLabel = payload.label || secretLetterConfig.linkLabel || 'Mở đường link bí mật';
        link.href = secretLinkUrl;
        link.hidden = false;
        const linkText = link.querySelector('span');
        if (linkText) linkText.textContent = secretLinkLabel;
        if (status) status.textContent = 'Link đã sẵn sàng.';
        secretLinkLoaded = true;
        if (popupWindow) popupWindow.location.href = secretLinkUrl;
        return secretLinkUrl;
    } catch (error) {
        if (status) status.textContent = 'Link vẫn đang bị khóa hoặc Cloudflare chưa cấu hình xong.';
        if (popupWindow) popupWindow.close();
        return '';
    }
}

function togglePaperLetter() {
    const stage = document.getElementById('secret-letter-stage');
    if (!stage) return;
    if (stage.classList.contains('opened')) {
        stage.classList.remove('opened');
        return;
    }
    stage.classList.add('opened');
    loadSecretLink();
}

async function handleSecretLinkClick(event) {
    event.stopPropagation();
    prepareSecretLinkButton();
}

function closeSecretLetter() {
    const stage = document.getElementById('secret-letter-stage');
    if (!stage) return;
    stage.classList.remove('open', 'opened');
    stage.setAttribute('aria-hidden', 'true');
}

const codeLetterButton = document.getElementById('code-letter');
const closeLetterButton = document.getElementById('secret-letter-close');
const paperLetter = document.getElementById('paper-letter');
const secretLinkButton = document.getElementById('secret-link-btn');
codeLetterButton && codeLetterButton.addEventListener('click', (event) => {
    event.stopPropagation();
    togglePaperLetter();
});
paperLetter && paperLetter.addEventListener('click', (event) => event.stopPropagation());
secretLinkButton && secretLinkButton.addEventListener('click', handleSecretLinkClick);
closeLetterButton && closeLetterButton.addEventListener('click', closeSecretLetter);
document.addEventListener('keydown', (event) => {
    const stage = document.getElementById('secret-letter-stage');
    if (event.key === 'Escape' && stage && stage.classList.contains('open')) closeSecretLetter();
});

let secretStep = 0;
const secretAnswers = [];

const SECRET_HASHES = readObject('secret.hashes', {
    q1: ["5569fee58852767e54549a63c670a7b9239373162057ab9cfa115cbd7c8e0312"],
    q2: ["cfccfcdeb2a5022c816b8c3e50353698c6994a2a7bea4b8ea6aef2fe56880f22", "4f9db7f8e5068a3ed09c4bdf2ddd980a290126b497155aba1b4a385622d13144"],
    q3: ["edb945ceb76842650f31c6a9aca3738c8b279d26215c172000dbb359d1122565", "9fe5e0a43712f05785002103cfac2add80771a19d76f2c562633f65375ea5581", "2a043f367b9f0b049e6058c73f48e6ddcb18817643ee2670e9723b549cf92522", "bf81d5020b8144437d0264d3d4d6299efcdd0eceae863dd38d7bb3aaaf65b910", "51945df720a5a6e216939c07a49713aa1745b28c88a901548d3c499fc34a7057", "13bbbbfaaf34c58eb5865c9dd5a14f2a5f90574f2d71836d80e665fc2a534182", "99dd7c430a2df2a02d96a037c69e993b9ade9986bbcfb365db5f3e4b48f55a02", "1adb9cc750c4b720ab417abb40cb764bb123db073305311e646821a9883871fd", "df224bb7fbd8007a594eff43282bd9f20bc81e068ca0f51dc3b5bda7c6b6bfd0", "b2b8ae9ffb956e2b14cce0c2e19700ac2d9b6734f2901c3cc4d53bc0e53b7f6c"],
    q4: [["6ca5cab77e702c787b4c14b3d3bf26bad43da606be6eed04ab0b9720120ae081", "834c3f2a14761344390c63cd617290a7e788def05f64f34e61670eba5d2a8c81", "8517b64a7dfada982abdf62810e1c248d645151dc3d2352075c5cad87b3a2221"], ["09fc4d396def2851157d5a4dc35f7e86f56c079a7a95c3365f14d368f4c23454", "d6a72360eeb5ee83ad84df5da11791b59f9b26a295165a7a44719a6e3fcbd4fe"], ["59a4432dd23c905b15cdbec9f74a19330b9120e7672add44930595e6fa106243", "8db8074f03421353e962756839c036480f498141e07c7af8cfeb6b36cc59e562", "0209442e115ad7bc79fd281d91423a86b619e3c711fe574b7cc198d2e3c461c4"], ["5694d08a2e53ffcae0c3103e5ad6f6076abd960eb1f8a56577040bc1028f702b", "4f1d5073699e13bec20d5ad5e61ddfd4d06fd8e35fc5e4d5260eb72a968aa009", "ef260e9aa3c673af240d17a2660480361a8e081d1ffeca2a5ed0e3219fc18567", "9623c1ece5cf9eac8c087030d2c4be5747556cf40920ebfeba1fcc0cc976f123"], ["3524a999125607cc498c6d0300828b0fe9ee90ca7bda75eb3eabd9133fa9a994", "ff460cf152ea8401e167a3305e73d0665154452c988abaf46fece3035bf55b09", "cde48537ca2c28084ff560826d0e6388b7c57a51497a6cb56f397289e52ff41b"]],
    q5: ["4b2f2ae302905c6447f8b59844490cb8e072e8f90aba9bbf7785cea9ca2a4207", "57cd5be2dda0570e03573bd0bc3f22b2ceb0d9e3100c935bcfa4d3b53d5e45ba"],
    q6: ["e32939b51a3293028fd1d006c292986c112bab965fa05c1f1ecd44778d1d310e", "b56c86c27bd9d6584c882b96f062e67fd134f2020cb72926098799ce07a5f4a0"],
    q7: ["fe1a5594ccefa1f31b4439e4c6f07ad6207baa509c3f48d1873225c96f789500", "145a97f9907d27b2d76b4eb3f57ed0b1a8843f08ed82355462ff4bc50d4849d3"],
    q8: ["e18431606a21fa92d44f11e8a4fa870426d8c9f07803ec17526989ad95720435", "944100e1bc02d93179470af95e21cbfea0ed616d73d7bbb6d3c3c9a70edf4783", "6830bb9bc596968ce79c91a50963b3b9d9838bc2c4dcc8af5c19646a60faf6ac"],
    q9: ["d510ce394c546e3d2de98b97dff4b13854a46bc5f67a339be1a69aaf064bf965", "5cabcb094df62bf5ee3916c50a758cc8024a0019ae5701efb6893d92383c84b3", "d56d0ff69b62792a00a361fbf6e02e2a634a7a8da1c3e49d59e71e0f19c27875", "83116acf18e4dc4414762f584ff43d9979ff2c2b0e9e48fbc97b21e23d7004ec", "0e98cc0b1589b955ff17cd30084aafa0b0d2248fa64b1335bac484f39857ec04"],
    q10: ["6f32ebbc1ee9cf3867df5f86f071ee147c6190ac7bfd88330fd8996a0abb512e", "0760f5999d428fab8983aca04b7529924f838e952f11630ce30f1ff764047c5b"]
});

const secretQuestionData = readArray('secret.questions', [
    { question: "1/10 - Ngày tháng năm sinh của Duy Lâm?", placeholders: ["Nhập ngày / tháng / năm"], validator: "birthDate", error: "Sai rồi. Hãy thử lại." },
    { question: "2/10 - Tên gọi ở nhà của tôi là gì?", placeholders: ["Nhập tên gọi ở nhà"], validator: "homeName", error: "Chưa đúng rồi. Hãy thử lại." },
    { question: "3/10 - Thể loại nhạc mà tôi yêu thích là gì?", placeholders: ["Nhập thể loại nhạc"], validator: "musicTaste", error: "Chưa đúng rồi. Hãy thử lại." },
    { question: "4/10 - Sở thích của tôi là gì? Trả lời ít nhất 2 ý đúng.", placeholders: ["Sở thích thứ 1", "Sở thích thứ 2"], validator: "hobbies", error: "Câu này cần ít nhất 2 ý đúng." },
    { question: "5/10 - Tên thật của người bạn thân nhất của tôi?", placeholders: ["Nhập đầy đủ họ tên"], validator: "bestFriend", error: "Chưa đúng người rồi. Hãy nhập đầy đủ họ tên nhé!" },
    { question: "6/10 - Loài động vật Duy Lâm thích?", placeholders: ["Nhập loài động vật"], validator: "favAnimal", error: "Chưa đúng rồi. Hãy thử lại." },
    { question: "7/10 - Tên thôn nơi tôi được sinh ra?", placeholders: ["Nhập tên thôn"], validator: "birthVillage", error: "Chưa đúng rồi. Hãy thử lại." },
    { question: "8/10 - Thứ tôi ghét nhất là gì?", placeholders: ["Nhập câu trả lời"], validator: "mostHated", error: "Chưa đúng rồi. Hãy thử lại." },
    { question: "9/10 - Quốc gia mà tôi muốn đến nhất một lần trong đời?", placeholders: ["Nhập tên quốc gia"], validator: "dreamCountry", error: "Chưa đúng rồi. Hãy thử lại." },
    { question: "10/10 - Môn học mà tôi chán nhất?", placeholders: ["Nhập môn học"], validator: "boringSubject", error: "Chưa đúng rồi. Hãy thử lại." }
]);

const secretQuestions = secretQuestionData.map(item => ({
    question: item.question || '',
    placeholders: Array.isArray(item.placeholders) ? item.placeholders : ['Nhập câu trả lời'],
    validate: (values) => validateSecretAnswer(item.validator, values),
    error: item.error || 'Chưa đúng rồi. Hãy thử lại.'
}));

async function validateSecretAnswer(type, values) {
    if (type === 'birthDate') return hashInSet(normalizeSecretDate(values[0]), SECRET_HASHES.q1 || []);
    if (type === 'homeName') return hashInSet(normalizeSecretText(values[0]), SECRET_HASHES.q2 || []);
    if (type === 'musicTaste') return hashCandidates(values[0], SECRET_HASHES.q3 || []);
    if (type === 'hobbies') {
        const joined = values.join(" ");
        const candidates = makeSecretCandidates(joined);
        let matched = 0;
        for (const group of (SECRET_HASHES.q4 || [])) {
            if (await anyCandidateInSet(candidates, group)) matched++;
        }
        return matched >= 2;
    }
    if (type === 'bestFriend') {
        const encodedTarget = readData('secret.bestFriendTargetEncoded', "bHV1IHRoaSBtYW4gbmhp");
        const targetHash = await sha256Hex(atob(encodedTarget));
        return await hashInSet(normalizeSecretText(values[0]), [targetHash]);
    }
    if (type === 'favAnimal') return hashCandidates(values[0], SECRET_HASHES.q6 || []);
    if (type === 'birthVillage') return hashCandidates(values[0], SECRET_HASHES.q7 || []);
    if (type === 'mostHated') return hashCandidates(values[0], SECRET_HASHES.q8 || []);
    if (type === 'dreamCountry') return hashCandidates(values[0], SECRET_HASHES.q9 || []);
    if (type === 'boringSubject') return hashCandidates(values[0], SECRET_HASHES.q10 || []);
    return false;
}

function openSecret() {
    resetSecretQuiz();
    document.getElementById('secret-modal').style.display = 'flex';
    renderSecretQuestion();
}

function closeSecret() {
    resetSecretQuiz();
    document.getElementById('secret-modal').style.display = 'none';
}

function resetSecretQuiz() {
    secretStep = 0;
    secretAnswers.length = 0;
    secretVisitorName = '';
    secretAwaitingName = false;
    const msg = document.getElementById('secret-message');
    if (msg) msg.textContent = '';
    const submitBtn = document.querySelector('.secret-submit');
    if (submitBtn) {
        submitBtn.textContent = 'NEXT';
        submitBtn.disabled = false;
    }
}

function normalizeSecretText(str) { return String(str || '').trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/[^a-z0-9\s/]/g, ' ').replace(/\s+/g, ' ').trim(); }
function normalizeSecretDate(str) { let raw = String(str || '').trim().replace(/[.\-\s]/g, '/'); if (/^\d{8}$/.test(raw)) { raw = raw.slice(0, 2) + '/' + raw.slice(2, 4) + '/' + raw.slice(4); } const parts = raw.split('/').filter(Boolean); if (parts.length !== 3) return raw; const day = String(parseInt(parts[0], 10)).padStart(2, '0'); const month = String(parseInt(parts[1], 10)).padStart(2, '0'); const year = parts[2]; return `${day}/${month}/${year}`; }
function normalizeSecretMonth(str) { let raw = String(str || '').trim().replace(/[.\-\s]/g, '/'); const parts = raw.split('/').filter(Boolean); if (parts.length < 2) return raw; const month = String(parseInt(parts[0], 10)).padStart(2, '0'); const year = parts[1]; return `${month}/${year}`; }
async function sha256Hex(value) { const data = new TextEncoder().encode(value); const buffer = await crypto.subtle.digest('SHA-256', data); return Array.from(new Uint8Array(buffer)).map(b => b.toString(16).padStart(2, '0')).join(''); }
async function hashInSet(value, hashSet) { const digest = await sha256Hex(value); return hashSet.includes(digest); }
function makeSecretCandidates(value) { const text = normalizeSecretText(value); const words = text.split(' ').filter(Boolean); const candidates = new Set([text, text.replace(/\s+/g, '')]); words.forEach(word => candidates.add(word)); for (let i = 0; i < words.length - 1; i++) { candidates.add(words[i] + ' ' + words[i + 1]); candidates.add(words[i] + words[i + 1]); } return [...candidates].filter(Boolean); }
async function anyCandidateInSet(candidates, hashSet) { for (const candidate of candidates) { if (await hashInSet(candidate, hashSet)) return true; } return false; }
async function hashCandidates(value, hashSet) { return anyCandidateInSet(makeSecretCandidates(value), hashSet); }

function renderSecretQuestion() {
    const q = secretQuestions[secretStep];
    const wrap = document.getElementById('secret-question-wrap');
    const label = document.getElementById('secret-step-label');
    const percent = document.getElementById('secret-step-percent');
    const fill = document.getElementById('secret-progress-fill');
    const msg = document.getElementById('secret-message');

    label.textContent = `QUESTION ${secretStep + 1}/10`;
    percent.textContent = `${Math.round((secretStep + 1) * 10)}%`;
    fill.style.width = `${(secretStep + 1) * 10}%`;
    msg.textContent = '';

    wrap.classList.remove('out');
    wrap.innerHTML = `
        <div class="secret-question">${q.question}</div>
        ${q.placeholders.map((ph, index) => `<input type="text" class="secret-input" data-secret-input="${index}" placeholder="${ph}" autocomplete="off">`).join('')}
    `;

    const firstInput = wrap.querySelector('.secret-input');
    setTimeout(() => firstInput && firstInput.focus(), 80);

    wrap.querySelectorAll('.secret-input').forEach(input => {
        input.addEventListener('keydown', (event) => {
            if (event.key === 'Enter') submitSecretStep();
            if (event.key === 'Escape') closeSecret();
        });
    });
}

function renderSecretNamePrompt() {
    secretAwaitingName = true;
    const wrap = document.getElementById('secret-question-wrap');
    const label = document.getElementById('secret-step-label');
    const percent = document.getElementById('secret-step-percent');
    const fill = document.getElementById('secret-progress-fill');
    const msg = document.getElementById('secret-message');
    const submitBtn = document.querySelector('.secret-submit');

    if (label) label.textContent = 'ACCESS NAME';
    if (percent) percent.textContent = '100%';
    if (fill) fill.style.width = '100%';
    if (msg) msg.textContent = '';
    if (submitBtn) submitBtn.textContent = 'OPEN';

    wrap.classList.remove('out');
    wrap.innerHTML = `
        <div class="secret-name-wrap">
            <div class="secret-question">${secretLetterConfig.namePrompt || 'Nhập tên của bạn để nhận thư'}</div>
            <input type="text" class="secret-input" data-secret-name-input placeholder="${secretLetterConfig.namePlaceholder || 'Tên của bạn'}" autocomplete="name" maxlength="80">
        </div>
    `;

    const input = wrap.querySelector('[data-secret-name-input]');
    setTimeout(() => input && input.focus(), 80);
    input && input.addEventListener('keydown', (event) => {
        if (event.key === 'Enter') submitSecretStep();
        if (event.key === 'Escape') closeSecret();
    });
}

async function submitSecretName() {
    const input = document.querySelector('[data-secret-name-input]');
    const msg = document.getElementById('secret-message');
    const submitBtn = document.querySelector('.secret-submit');
    const value = input ? input.value.trim().replace(/\s+/g, ' ') : '';

    if (!value) {
        if (input) input.classList.add('error');
        if (msg) msg.textContent = secretLetterConfig.nameRequiredMessage || 'Nhập tên đã nhé.';
        return;
    }

    secretVisitorName = value.slice(0, 80);
    if (msg) msg.textContent = 'Đúng rồi, đang mở khóa thư bí mật...';
    if (submitBtn) submitBtn.disabled = true;

    try {
        await unlockSecretOnServer();
    } catch (error) {}
    if (submitBtn) submitBtn.disabled = false;
    openSecretLetter();
    resetSecretQuiz();
}

let secretSubmitting = false;

async function submitSecretStep() {
    if (secretSubmitting) return;
    if (secretAwaitingName) {
        await submitSecretName();
        return;
    }

    const q = secretQuestions[secretStep];
    const wrap = document.getElementById('secret-question-wrap');
    const inputs = Array.from(wrap.querySelectorAll('.secret-input'));
    const values = inputs.map(input => input.value.trim());
    const msg = document.getElementById('secret-message');
    const submitBtn = document.querySelector('.secret-submit');

    inputs.forEach(input => input.classList.remove('error'));

    if (values.some(v => !v)) {
        inputs.filter(input => !input.value.trim()).forEach(input => input.classList.add('error'));
        msg.textContent = 'Nhập hết ô trả lời đã nhé.';
        return;
    }

    secretSubmitting = true;
    if (submitBtn) submitBtn.disabled = true;

    const isCorrect = await q.validate(values);

    secretSubmitting = false;
    if (submitBtn) submitBtn.disabled = false;

    if (!isCorrect) {
        inputs.forEach(input => input.classList.add('error'));
        msg.textContent = q.error;
        return;
    }

    secretAnswers[secretStep] = values;
    createParticles(window.innerWidth / 2, window.innerHeight / 2);

    if (secretStep >= secretQuestions.length - 1) {
        msg.textContent = 'Đúng cả 10 câu rồi. Xuất sắc!';
        renderSecretNamePrompt();
        return;
    }

    wrap.classList.add('out');
    setTimeout(() => {
        secretStep++;
        renderSecretQuestion();
    }, 230);
}


// ============================================================
// ONEKO PIXEL PET
// ============================================================
(function onekoPet() {
    const ONEKO_CONFIG = {
        size: 32,
        scale: 1.35,
        speed: 10,
        stopDistance: 48,
        frameMs: 100,
        bubbleTime: 2600,
        returnDelay: 30000,
        ...readObject('oneko', {}),
        phrases: readArray('oneko.phrases', ["Click vô tui làm gì", "Meow~", "Tui là Dylanz", "người sẽ giúp bạn khám phá profile này", "Meow", "Mlem mlem~"])
    };

    document.documentElement.style.setProperty('--oneko-size', ONEKO_CONFIG.size + 'px');
    document.documentElement.style.setProperty('--oneko-scale', ONEKO_CONFIG.scale);
    document.documentElement.style.setProperty('--oneko-speed', ONEKO_CONFIG.speed);
    document.documentElement.style.setProperty('--oneko-stop-distance', ONEKO_CONFIG.stopDistance);
    document.documentElement.style.setProperty('--oneko-bubble-time', ONEKO_CONFIG.bubbleTime + 'ms');

    const nekoEl = document.createElement("div");
    const bubbleEl = document.createElement("div");

    let nekoPosX = 32; let nekoPosY = 32; let mousePosX = window.innerWidth / 2; let mousePosY = window.innerHeight / 2;
    let frameCount = 0; let idleTime = 0; let idleAnimation = null; let idleAnimationFrame = 0; let bubbleTimer = null; let phraseIndex = 0;
    let nekoMode = "follow";
    let nekoTargetX = mousePosX;
    let nekoTargetY = mousePosY;
    let nekoReturnTimer = null;

    const spriteSets = {
        idle: [[-3, -3]], alert: [[-7, -3]], scratch: [[-5, 0], [-6, 0], [-7, 0]],
        tired: [[-3, -2]], sleeping: [[-2, 0], [-2, -1]],
        N: [[-1, -2], [-1, -3]], NE: [[0, -2], [0, -3]], E: [[-3, 0], [-3, -1]], SE: [[-5, -1], [-5, -2]],
        S: [[-6, -3], [-7, -2]], SW: [[-5, -3], [-6, -1]], W: [[-4, -2], [-4, -3]], NW: [[-1, 0], [-1, -1]]
    };

    function create() {
        nekoEl.id = "oneko";
        nekoEl.style.backgroundImage = "url('data:image/gif;base64,R0lGODlhAAGAAJECAAAAAP///wAAAAAAACH5BAEAAAIALAAAAAAAAYAAAAL/lH8AtizbkJy02ouz3ljxD4biSDJBACXPWrbuCwIoTNd2fEKKp0faDvTdhiTZjIgkel4y4Cm3wz0VKGGyEi1ZJcbj9etqbqXdJ/QjLkOz4ESuKIybl7exiF6ftpq5uf6nBmXm1fZwFtLElRBICJPIVDVUZgc45ffWATFHNVnI9cdhFGcyOKc1IQp5OMJmuMnaNQmaIds36+naeBGrKFqKedfIuzdI2bH2EGiM9ftrB5RbfIubu0w15aOJ0rxskUo6LfWKWMyom+lUDk0huuMcDrjOiu3NvWjpXPSnHMpmroOm2TZToQSWehbLXJ9uE/wgkHdsUxxlmK5hK6bvYr4f/9gsHnzEUWAnNNdi0duV8B+wGDIk9NnwLwKjb9o8LoRIyyDBkDoFMYwm8tyuKmrcWVOIryKeoewCMKCEdIbKI9p6nuSpk6HCoiBzJr3082nPpewo8im3EkuQh06gjo0q1US6rDCDwmt68GOkukmLInKn7idcaUIRlGJx0a1ViZ1kxtwYEe1OrAMlF/4kslVBuv0Wf2OZ7e5gqz22GrSWF2NAsAknDyXalxxpcadX0TIa5CrmxSLBcRvLlgvgTWtwohpeWZDreu/SRp692m5Xb75sybIymlurILU4G5KjV+NdoPlsap27drNn2Vlto7qk3A/45tqZES25/vNTTh2Ri/82upFf4gzD13rsGfjeV6c5pl1WCLFlU2bTmBehampZBttykVnUDQ+8SRXWVAfZZ8tbbqjjWYjZ/QcYhyOiUyE/6r041FwO6vccYRbultyCDbRTUoyTqPhhhygKSBl8zjH3EVYVYihYbTueqOA7j4hx337c9UhkFc5odhx5Ch4lZolLCkdeKmTx+OGZTH7kEXZ5+TfQlZzE4+V4Wtqo54lxKnmZK39+teZD8eWZpzHDpYNeoa9BRiCVhJp00yJkRPqeixIViGhreg7Z10hvagoZSjIBA2Z0O+IoZlHSTPfXfsc8GRZQlHKZ462ivlnZVqkyWSuMkbIqoiWcwPoFd9z/gdYXPspusWiz9xmXjK5cchhdsHzJAa12WyZKTQ3mrVFcqckQ1iKdwriaIZzBsuqIc4V+y5h12oar1rOl6Ysdv9Xy26++/yoLBxLwwkTwwI7iy3DDDhMT6MMST0wxvgtXjHHGuKQg01OOXKwxSyGPjMYKHR+c77f3kvzJyiwzoW0U+wo6I3ovQ+wyxr+SAQtyy97GX3Ix/2zDzmoZ6qYWRNfBIcjAzjPVg6TuyoE0RSfUjw7lwJGFMk4jrG7EeIl9odALZUKohjAZIu5MHYZNNps/apqzb8UZ/drKpPaKGn1xN9QSDVEdNfgd2JKCsqpbGx7k12yl7d7Yp+kzEd6S/9tjqplqF9hi5AfWp/iUXgGX45eWfyKAU4a9FDrmwX2neZ+PkltnP4uM5jhcguUWGMhIcfV2em7Q5p1ccp1FYzDQ5fQjosXPPnkly0OPoAW/3J57m3NXJJ7orduzsJqxa24kb+dVx3dn2pMwyLa/oYgqhtsIz6mDhODhaY/69z0+1fX4ZxTiTS8MwCqWjM6lvSh55gx3kpSO9Bcxk7gKU9Qx0YyqR4xuvaFYkEJgkS74vviExi4QVBSlTqgbU3nNcXbD4NqQpsHmhdB1+2lQ8kpHHB2NMIQHLMtCpDU/z7HJXKNbX0BOJS/ukTA1lUsNDXEIwdr5CXL745XZujMe3P+RJIfPiwjv9uIGGS4RXZfTnfoAlTz0daeHwvki7fqzsxWFqEq9AZp85PO6Fk7qhJIbTK3YVcfO2WtvcfMjCKO3reyYkHwTpF6JgDQO4YyPiFCkoRy9RyJEFpF0nEvRo3CnGOIYsixPalLNphYXQZEGk5d7YlnKBD6tTNKUJAIlSso1ygqaL3RqBKMfY6MeQCrqPilKnJ+0mElQIuSR4ekT8gaYNydOB0voctaAdPicUnbvPM5TTjvKSBpkqbJdyKBfjQ4lHgUWro30CmLSxsYu37WJlT4cF6NaSU20iJOaXPkb9vi0QQoyJ0JiGNUd/Wk3ruCpXMRExhZ9FtAk6hD/lWtaQhpaFAxCboeF1VjUMCf1zrJZiSRIdMy9AJgeYvmNS/NDh5+g9g9xMUacMBTkSavVkZA+TRXFOVqCnGgsLJFJVlwTmEyVGEGTFvQOJoOGMXcKM2rVD47p0unNoPrUfBXBZCrIKl7qpgQ3MvSbV81ISS3GVQc00HBXfdaeOFrW42QDrKxIK1fpGte86pWAJ2PBXv8K2MBeQapME6xhw6SzdiZMpng9LEnygFCgmfN/z5QPTZXX2ImdzqxFs2pn4hQS/DjLqzx5FztKprQmOlRw/tOCZ6lDpwB6kYqkveUthskt283jft6C66gE99pMdlOIUzQTHyG2OL/a56x1/4nZbdsZ3E8CN7I/nd+fHFXZoOTsdw7Aquxolq181bGo/SFvljLCzKRQNrZtQS4ZQymVze1GgULRZnQdeMOpynd0KqFWdn+z3felQLgAvE0koSrJcDpmk66s5HfhaTp49dK490WaNJ9BTth8NL/3cBMoqRIoRR6SksxbUArDiFLZupaLxL2O0KKZ3BpuDpDvTdqKxCZHMnjrxMUVMOOClkOaVoduMLYQraxIERHObib79Q2Ts2hRNNISnnE63BkXiJAhd6TIGFlndanIYSpVFnnlc6exsojOIHrNwWEWbm+l2EfyWbGZ4x1irzSZ4Do5i8cW1rN1ZjzLBrdS0G4erv+SkynnZMKtzkO8FSXxY60fgvGnke4VlxdUEFpd1s507CmwjOvIeRYmyWazTqMPGrsxOPqZAhVLFOnpQxZPOo+w7PSntslgUWNYh/DBkbLgR1VVMzKe/ws0QuOJSZD8kqoLJQrYbpzsiYq2TtiF5nJXeY5p4zlJ6AuH+LDNO/qeNGxbIfAHQw1rVy97KTd2bjW9l78bzfWC7jbxl768bjZbFci1IQsHH9znP0c7gStOd55vxOFKb3u+2PSKRjUyHynfN8lsDLiDCt7m48i6off86p71yd+Gz+rh5Ip4oOv9cfkCNFHjhiVAoHfRjUK6lkJb1tvIJzsA4fwmO2woiXP/zeg5u3Uzg/LmqNIQ2l2z2uCuHtNqaAxnMeMX4BYH6O6EOeujh0pDnvrjR4ue9XOCLmu+quhKYopepE4cwLLstdNJ6TFJDLK2iGvagEFj92rz9m7u7fnQ/AU2IKaEsEk4Fh18qyanKvfHRgJPYynYajCMK0M0zizYpnt3jm1MTtRdruct5i+AbfZlBe2r5TF7NZQ49rCaV+viLVbh1cueqZl/fcN8O/vc676NTMN9rHYviQVbSmd3I7xcqzx6HJx+96VXSueV0J8mc3r54AX+UWuCuB/UlTa+MH6Ha+F7BPvutKzF62KfDl6vjgIVD1FeeiMRPtq2bWt4m+bzOxx2/5K+aLJ9Lkk0tBJGLdNdB7JG/LNG0xVhXvRSSnNvmLVltqJ13SQY2UeBaYd26MZ0bGY0BBJ5QEd1xYVEzjZngmZ28SMvbddFx7dC4Td11AZfVUFdZmQ4g5Rzu0QdPAKD8yZZMoiB0gd03ccrBXaDnJZx15ZhZcZJQwg8XUY4D1SEYkYo8WIlQmZtAWhxQdeDNehCWUg20NaFKcaCLWhllCZyXyVGWzh89vVdudRJvZYkFiQ9Y/cXOtc9ozYmt/ZGnaYfh5dhC+dxTJQyDOeGWkKEWJgyPrM0cWg+u8ZS70RqUWRlzWds0td9r/JajmZp+vaE6iYl2UNwjOiHLaiH1f9Qd1hkiAkyYbXFhoOWhJfWHCi4cau1XjQIXytFEDRRJdoUJZW2aS0jWirGiq04UGOhU78DJ/qlcrPEXenXHj/XFC5mLAIEa340JM2FZR74diMWYsrIGVfSjAemiEf4LqcoitKkjeSoR0D1LnbncDllazo4OBn4OHCof7IobClyiefGhdSGXjfnjhIHisKYCR6EaXCFKciiho/0PYTWdPKWdhG0SgR1WmT2j5G1aA9IPMx1cJ0ojeQoRy4zE9gYVEFyISgkj3kmTCinBwfzYf6UY4WWGRiXbv3Ea/kHO6kWeyRnkyMYdfPYDnqBeGjYUV9CXANZbuHjVBQyZDBpTQXFJ0yPZRrzgkuSoTe/w4ge4i7eV1NK4n+ZFk/7lF1dyYCA4olgJ5bHNE4lt13p4jv4M3leAotT01oDlRtzo0s+B1b/dTZOoitUQxNilXx5w1MgRxkK55Ko4jQx54MOZ3f7VpO4giakNJeykZcAkzWCF2yXF3doA2KxV11udD6YKYtkF4YV+DCTJ0hRaDAmeH+Y4XgIgy7atpOeQHeFF3qiR30VWJsKCEPPRjCWqVm5yXxzZXlLdQ/CaX3JCXqvpJzN6ZzUUAAAOw==')";
        nekoEl.style.left = "16px"; nekoEl.style.top = "16px"; bubbleEl.id = "oneko-bubble";
        document.body.appendChild(nekoEl); document.body.appendChild(bubbleEl);
        document.addEventListener('mousemove', (event) => { mousePosX = event.clientX; mousePosY = event.clientY; }, { passive: true });
        document.addEventListener('touchstart', handleTouch, { passive: true });
        nekoEl.addEventListener('click', (event) => { event.stopPropagation(); showBubble(); });
        nekoEl.addEventListener('touchend', (event) => { event.stopPropagation(); showBubble(); }, { passive: true });
        setSprite('idle', 0); updateBubblePosition(); window.onekoInterval = setInterval(frame, ONEKO_CONFIG.frameMs);
    }

    function handleTouch(event) { if (!event.touches || !event.touches.length) return; mousePosX = event.touches[0].clientX; mousePosY = event.touches[0].clientY; }
    function setSprite(name, frame) { const sprite = spriteSets[name][frame % spriteSets[name].length]; nekoEl.style.backgroundPosition = `${sprite[0] * ONEKO_CONFIG.size}px ${sprite[1] * ONEKO_CONFIG.size}px`; }
    function resetIdleAnimation() { idleAnimation = null; idleAnimationFrame = 0; }
    function idle() {
        idleTime += 1;
        if (idleTime > 10 && Math.floor(Math.random() * 200) === 0 && idleAnimation == null) { idleAnimation = ["sleeping", "scratch"][Math.floor(Math.random() * 2)]; }
        switch (idleAnimation) {
            case "sleeping": if (idleAnimationFrame < 8) { setSprite("tired", 0); break; } setSprite("sleeping", Math.floor(idleAnimationFrame / 4)); if (idleAnimationFrame > 192) resetIdleAnimation(); break;
            case "scratch": setSprite("scratch", idleAnimationFrame); if (idleAnimationFrame > 9) resetIdleAnimation(); break;
            default: setSprite("idle", 0); return;
        }
        idleAnimationFrame += 1;
    }
    function updatePosition() { nekoEl.style.left = `${nekoPosX - ONEKO_CONFIG.size / 2}px`; nekoEl.style.top = `${nekoPosY - ONEKO_CONFIG.size / 2}px`; updateBubblePosition(); }
    function updateBubblePosition() { const scale = ONEKO_CONFIG.scale; bubbleEl.style.left = `${nekoPosX}px`; bubbleEl.style.top = `${nekoPosY - (ONEKO_CONFIG.size * scale) - 18}px`; }
    function setWalkSprite(diffX, diffY, distance) {
        let direction = "";
        direction = diffY / distance > 0.5 ? "N" : "";
        direction += diffY / distance < -0.5 ? "S" : "";
        direction += diffX / distance > 0.5 ? "W" : "";
        direction += diffX / distance < -0.5 ? "E" : "";
        setSprite(direction || "idle", frameCount);
    }
    function walkTo(targetX, targetY, speed = ONEKO_CONFIG.speed) {
        const diffX = nekoPosX - targetX;
        const diffY = nekoPosY - targetY;
        const distance = Math.sqrt(diffX ** 2 + diffY ** 2);
        if (distance < speed) return distance;
        setWalkSprite(diffX, diffY, distance);
        nekoPosX -= (diffX / distance) * speed;
        nekoPosY -= (diffY / distance) * speed;
        updatePosition();
        return distance;
    }
    function startNekoEscape({ keepBubble = false } = {}) {
        if (nekoMode !== "follow") return;
        nekoMode = "escaping";
        if (!keepBubble) bubbleEl.classList.remove('show');
        idleAnimation = null;
        idleAnimationFrame = 0;
        const exitLeft = nekoPosX < window.innerWidth / 2;
        nekoTargetX = exitLeft ? -ONEKO_CONFIG.size * 4 : window.innerWidth + ONEKO_CONFIG.size * 4;
        nekoTargetY = Math.max(ONEKO_CONFIG.size, Math.min(window.innerHeight - ONEKO_CONFIG.size, nekoPosY + (Math.random() - 0.5) * 180));
    }
    function hideNekoTemporarily() {
        nekoMode = "hidden";
        nekoEl.style.opacity = "0";
        nekoEl.style.pointerEvents = "none";
        bubbleEl.classList.remove('show');
        clearTimeout(nekoReturnTimer);
        nekoReturnTimer = setTimeout(returnNekoFromOutside, Number(ONEKO_CONFIG.returnDelay || 30000));
    }
    function returnNekoFromOutside() {
        const enterLeft = Math.random() < 0.5;
        nekoPosX = enterLeft ? -ONEKO_CONFIG.size * 3 : window.innerWidth + ONEKO_CONFIG.size * 3;
        nekoPosY = Math.max(ONEKO_CONFIG.size, Math.min(window.innerHeight - ONEKO_CONFIG.size, mousePosY || window.innerHeight / 2));
        nekoEl.style.opacity = "1";
        nekoMode = "returning";
        updatePosition();
    }
    function showBubble() {
        if (!isEffectEnabled('oneko') || nekoMode !== "follow") return;
        const phrases = ONEKO_CONFIG.phrases;
        if (!phrases.length) return;
        const currentIndex = phraseIndex;
        bubbleEl.textContent = phrases[currentIndex];
        phraseIndex = currentIndex + 1;
        bubbleEl.classList.add('show'); updateBubblePosition();
        clearTimeout(bubbleTimer); bubbleTimer = setTimeout(() => { bubbleEl.classList.remove('show'); }, ONEKO_CONFIG.bubbleTime);
        if (phraseIndex >= phrases.length) {
            phraseIndex = 0;
            clearTimeout(bubbleTimer);
            startNekoEscape({ keepBubble: true });
            bubbleTimer = setTimeout(() => { bubbleEl.classList.remove('show'); }, ONEKO_CONFIG.bubbleTime);
        }
    }
    function frame() {
        if (!isEffectEnabled('oneko')) { bubbleEl.classList.remove('show'); return; }
        if (nekoMode === "hidden") return;
        frameCount += 1; const diffX = nekoPosX - mousePosX; const diffY = nekoPosY - mousePosY; const distance = Math.sqrt(diffX ** 2 + diffY ** 2);
        if (nekoMode === "escaping") {
            const escapeDistance = walkTo(nekoTargetX, nekoTargetY, ONEKO_CONFIG.speed * 1.35);
            if (escapeDistance < ONEKO_CONFIG.speed * 1.6) hideNekoTemporarily();
            return;
        }
        if (nekoMode === "returning") {
            const returnDistance = walkTo(mousePosX, mousePosY, ONEKO_CONFIG.speed * 1.15);
            if (returnDistance < ONEKO_CONFIG.stopDistance) {
                nekoMode = "follow";
                nekoEl.style.pointerEvents = "auto";
            }
            return;
        }
        if (distance < ONEKO_CONFIG.speed || distance < ONEKO_CONFIG.stopDistance) { idle(); updateBubblePosition(); return; }
        idleAnimation = null; idleAnimationFrame = 0;
        if (idleTime > 1) { setSprite("alert", 0); idleTime = Math.min(idleTime, 7); idleTime -= 1; updateBubblePosition(); return; }
        walkTo(mousePosX, mousePosY);
    }
    create();
})();

// ============================================================
// PIXEL ENCHANT CLICK PARTICLE SYSTEM
// ============================================================
const pCanvas = document.getElementById('particle-canvas');
const pCtx = pCanvas.getContext('2d');
pCanvas.width = window.innerWidth;
pCanvas.height = window.innerHeight;

const particles = [];
const enchantTexts = readArray('effects.enchantTexts', ['✦ MAGIC ✦', '+XP', 'ENCHANT', 'CRIT!', '+MANA', 'RARE!', '✧ POWER ✧']);
const enchantColors = readArray('effects.enchantColors', ['#b06cff', '#7d5cff', '#59d8ff', '#fff06a', '#ffffff', '#55ff8a']);

function createParticles(x, y) {
    if (!isEffectEnabled('particles')) return;
    createEnchantText(x, y);
    createEnchantRing(x, y);

    const count = 34;
    for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = Math.random() * 120 + 80;
        const color = enchantColors[Math.floor(Math.random() * enchantColors.length)];
        particles.push({
            x: x + (Math.random() * 10 - 5), y: y + (Math.random() * 10 - 5),
            vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed,
            gravity: Math.random() * 80 + 30, size: Math.random() > 0.75 ? 10 : 8,
            color, alpha: 1, rot: Math.random() * Math.PI, vr: (Math.random() - 0.5) * 8,
            shape: Math.random() > 0.72 ? 'plus' : 'square', born: performance.now(), life: Math.random() * 240 + 760
        });
    }
    startParticleLoop();
}

function createEnchantText(x, y) {
    const text = document.createElement('div'); text.className = 'mc-click-text';
    text.textContent = enchantTexts[Math.floor(Math.random() * enchantTexts.length)];
    text.style.left = `${x + (Math.random() * 20 - 10)}px`; text.style.top = `${y - 20}px`;
    text.style.color = enchantColors[Math.floor(Math.random() * enchantColors.length)];
    document.body.appendChild(text); setTimeout(() => text.remove(), 950);
}

function createEnchantRing(x, y) {
    const ring = document.createElement('div'); ring.className = 'mc-click-ring';
    ring.style.left = `${x}px`; ring.style.top = `${y}px`;
    document.body.appendChild(ring); setTimeout(() => ring.remove(), 620);
}

let lastParticleFrame = performance.now();
let particleLoopActive = false;
function startParticleLoop() {
    if (particleLoopActive) return;
    particleLoopActive = true;
    lastParticleFrame = performance.now();
    requestAnimationFrame(animateParticles);
}
function animateParticles(now) {
    if (!isEffectEnabled('particles') || particles.length === 0) {
        particles.length = 0;
        pCtx.clearRect(0, 0, pCanvas.width, pCanvas.height);
        particleLoopActive = false;
        return;
    }
    const dt = Math.min((now - lastParticleFrame) / 1000, 0.05); lastParticleFrame = now;
    pCtx.clearRect(0, 0, pCanvas.width, pCanvas.height);
    for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i]; const age = now - p.born; const t = age / p.life;
        if (t >= 1) { particles.splice(i, 1); continue; }
        p.x += p.vx * dt; p.y += p.vy * dt; p.vy += p.gravity * dt; p.rot += p.vr * dt; p.alpha = Math.max(0, 1 - t);
        pCtx.save(); pCtx.globalAlpha = p.alpha; pCtx.translate(Math.round(p.x), Math.round(p.y)); pCtx.rotate(p.rot);
        pCtx.fillStyle = p.color; pCtx.shadowColor = p.color; pCtx.shadowBlur = 14;
        const size = p.size;
        if (p.shape === 'plus') { pCtx.fillRect(-size / 2, -size * 1.5, size, size * 3); pCtx.fillRect(-size * 1.5, -size / 2, size * 3, size); } 
        else { pCtx.fillRect(-size / 2, -size / 2, size, size); if (Math.random() > 0.65) pCtx.fillRect(size / 2, -size / 2, size / 2, size / 2); }
        pCtx.restore();
    }
    if (particles.length > 0) requestAnimationFrame(animateParticles);
    else {
        pCtx.clearRect(0, 0, pCanvas.width, pCanvas.height);
        particleLoopActive = false;
    }
}

document.addEventListener('click', (e) => {
    if (!isEffectEnabled('particles')) return;
    if (e.target.closest('#secret-modal input') || e.target.closest('#dynamic-panel') || e.target.closest('#secret-letter-stage')) return;
    createParticles(e.clientX, e.clientY);
});

// ============================================================
// WINTER SNOW & RAIN WEATHER SYSTEM
// ============================================================
const rainCanvas = document.getElementById('rain-canvas');
const rCtx = rainCanvas.getContext('2d');
const DPR = Math.min(window.devicePixelRatio || 1, 1.5);
let weatherW = window.innerWidth;
let weatherH = window.innerHeight;

function resizeRain() {
    weatherW = window.innerWidth;
    weatherH = window.innerHeight;
    rainCanvas.width = Math.round(weatherW * DPR);
    rainCanvas.height = Math.round(weatherH * DPR);
    rainCanvas.style.width = weatherW + 'px';
    rainCanvas.style.height = weatherH + 'px';
    rCtx.setTransform(DPR, 0, 0, DPR, 0, 0);
}
resizeRain();

const isMobileViewport = window.innerWidth < 768;
const dropCount = isMobileViewport ? 50 : 100;
const windAngle = 0.15;
const drops = [];
const splashes = [];
for (let i = 0; i < dropCount; i++) {
    drops.push({
        x: Math.random() * weatherW,
        y: Math.random() * weatherH,
        speed: Math.random() * 6 + 3,
        length: Math.random() * 18 + 8,
        opacity: Math.random() * 0.3 + 0.1,
        width: Math.random() < 0.2 ? 1.5 : 0.8
    });
}

const snowCount = isMobileViewport ? 58 : 115;
const snowflakes = [];
for (let i = 0; i < snowCount; i++) {
    const layer = i % 3; // 0: distant, 1: mid, 2: foreground crystal
    snowflakes.push({
        x: Math.random() * weatherW,
        y: Math.random() * weatherH,
        r: layer === 2 ? Math.random() * 2.6 + 2.8 : (layer === 1 ? Math.random() * 1.8 + 1.5 : Math.random() * 1.1 + 0.8),
        vy: layer === 2 ? Math.random() * 1.15 + 0.85 : (layer === 1 ? Math.random() * 0.75 + 0.5 : Math.random() * 0.45 + 0.25),
        vx: (Math.random() - 0.5) * 0.35,
        swayAmp: layer === 2 ? Math.random() * 0.9 + 0.5 : Math.random() * 0.5 + 0.2,
        swaySpeed: Math.random() * 0.018 + 0.008,
        phase: Math.random() * Math.PI * 2,
        rot: Math.random() * Math.PI,
        vrot: (Math.random() - 0.5) * 0.025,
        opacity: layer === 2 ? Math.random() * 0.35 + 0.58 : (layer === 1 ? Math.random() * 0.3 + 0.38 : Math.random() * 0.24 + 0.2),
        crystal: layer === 2 && Math.random() < 0.45
    });
}

function drawCrystalFlake(ctx, x, y, radius, rot, opacity) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.strokeStyle = `rgba(240, 248, 255, ${opacity})`;
    ctx.lineWidth = Math.max(0.9, radius * 0.22);
    ctx.lineCap = 'round';
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI) / 3;
        const cos = Math.cos(a);
        const sin = Math.sin(a);
        ctx.moveTo(0, 0);
        ctx.lineTo(cos * radius, sin * radius);
        const bx = cos * radius * 0.62;
        const by = sin * radius * 0.62;
        const branch = radius * 0.32;
        ctx.moveTo(bx, by);
        ctx.lineTo(bx + Math.cos(a + 0.65) * branch, by + Math.sin(a + 0.65) * branch);
        ctx.moveTo(bx, by);
        ctx.lineTo(bx + Math.cos(a - 0.65) * branch, by + Math.sin(a - 0.65) * branch);
    }
    ctx.stroke();
    ctx.restore();
}

// Pre-render one soft glowing snowflake sprite once (eliminates thousands of createRadialGradient calls/sec!)
const snowGlowSprite = (() => {
    const c = document.createElement('canvas');
    c.width = 32;
    c.height = 32;
    const gctx = c.getContext('2d');
    const g = gctx.createRadialGradient(16, 16, 0, 16, 16, 16);
    g.addColorStop(0, 'rgba(255, 255, 255, 1)');
    g.addColorStop(0.55, 'rgba(225, 242, 255, 0.65)');
    g.addColorStop(1, 'rgba(225, 242, 255, 0)');
    gctx.fillStyle = g;
    gctx.fillRect(0, 0, 32, 32);
    return c;
})();

let lastWeatherFrame = 0;
function drawWeather(now) {
    const mode = getWeatherMode();
    if (mode === 'off') {
        rCtx.clearRect(0, 0, weatherW, weatherH);
        setTimeout(() => requestAnimationFrame(drawWeather), 400);
        return;
    }
    if (document.hidden) {
        setTimeout(() => requestAnimationFrame(drawWeather), 300);
        return;
    }
    if (now - lastWeatherFrame < 22) {
        requestAnimationFrame(drawWeather);
        return;
    }
    lastWeatherFrame = now;

    rCtx.clearRect(0, 0, weatherW, weatherH);

    if (mode === 'snow') {
        for (let i = 0; i < snowflakes.length; i++) {
            const f = snowflakes[i];
            f.phase += f.swaySpeed;
            f.rot += f.vrot;
            f.x += f.vx + Math.sin(f.phase) * f.swayAmp;
            f.y += f.vy;

            if (f.y > weatherH + 12) {
                f.y = -12;
                f.x = Math.random() * weatherW;
            }
            if (f.x > weatherW + 14) f.x = -14;
            else if (f.x < -14) f.x = weatherW + 14;

            if (f.crystal) {
                drawCrystalFlake(rCtx, f.x, f.y, f.r * 1.45, f.rot, f.opacity);
            } else {
                const rad = f.r * 1.6;
                rCtx.globalAlpha = f.opacity;
                rCtx.drawImage(snowGlowSprite, f.x - rad, f.y - rad, rad * 2, rad * 2);
            }
        }
        rCtx.globalAlpha = 1;
        requestAnimationFrame(drawWeather);
        return;
    }

    // Rain mode
    rCtx.lineCap = 'round';
    const buckets = {};
    for (let i = 0; i < drops.length; i++) {
        const d = drops[i];
        const key = Math.round(d.opacity * 10);
        if (!buckets[key]) buckets[key] = [];
        buckets[key].push(d);
    }
    for (const key in buckets) {
        const opacity = key / 10;
        rCtx.strokeStyle = `rgba(255,255,255,${opacity})`;
        rCtx.beginPath();
        const group = buckets[key];
        for (let j = 0; j < group.length; j++) {
            const d = group[j];
            rCtx.moveTo(d.x, d.y);
            rCtx.lineTo(d.x + Math.sin(windAngle) * d.length, d.y + d.length);
            d.x += Math.sin(windAngle) * d.speed * 0.3;
            d.y += d.speed;
            if (d.y > weatherH) {
                if (Math.random() < 0.3) splashes.push({ x: d.x, y: weatherH - 2, r: 0, opacity: 0.4 });
                d.y = -d.length;
                d.x = Math.random() * weatherW;
            }
            if (d.x > weatherW) d.x = 0;
        }
        rCtx.stroke();
    }
    if (splashes.length > 20) splashes.splice(0, splashes.length - 20);
    for (let i = splashes.length - 1; i >= 0; i--) {
        const s = splashes[i];
        rCtx.beginPath();
        rCtx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        rCtx.strokeStyle = `rgba(255,255,255,${s.opacity})`;
        rCtx.lineWidth = 0.5;
        rCtx.stroke();
        s.r += 0.4;
        s.opacity -= 0.05;
        if (s.opacity <= 0) splashes.splice(i, 1);
    }
    requestAnimationFrame(drawWeather);
}
requestAnimationFrame(drawWeather);

// ============================================================
// FROSTED CONDENSATION GLASS (WIPE WITH MOUSE OR TOUCH)
// ============================================================
(function initFrostGlass() {
    const frostCanvas = document.getElementById('frost-canvas');
    if (!frostCanvas) return;
    const fCtx = frostCanvas.getContext('2d');
    const fogSource = document.createElement('canvas');
    const fogCtx = fogSource.getContext('2d');
    const wipeMask = document.createElement('canvas');
    const wipeCtx = wipeMask.getContext('2d');

    const MAX_FROST_OPACITY = 0.62; // Hard cap: never exceeds soft milky-white glass mist
    const BUILDUP_MS = 16000;       // Smoothly steams up from 0% -> cap over 16 seconds
    const FROST_SCALE = 0.5;        // Render soft mist at 0.5x resolution (4x fewer pixels, identical look)
    let fW = Math.max(1, Math.round(window.innerWidth * FROST_SCALE));
    let fH = Math.max(1, Math.round(window.innerHeight * FROST_SCALE));
    let maskScale = FROST_SCALE;
    let lastWipeX = null;
    let lastWipeY = null;
    let lastMoveTime = 0;
    let frostStartedAt = 0;
    let frostActive = false;
    let hasWipeMarks = false;
    let wipeFadeTicksLeft = 0;
    let frostRenderQueued = false;
    let currentProgress = 0;

    function buildFogTexture(w, h) {
        fogSource.width = w;
        fogSource.height = h;
        fogCtx.clearRect(0, 0, w, h);

        // Clean neutral frosted-white glass condensation (never turns blue!)
        const baseGrad = fogCtx.createLinearGradient(0, 0, 0, h);
        baseGrad.addColorStop(0, 'rgba(244, 248, 252, 0.34)');
        baseGrad.addColorStop(0.5, 'rgba(248, 250, 252, 0.26)');
        baseGrad.addColorStop(1, 'rgba(240, 246, 252, 0.36)');
        fogCtx.fillStyle = baseGrad;
        fogCtx.fillRect(0, 0, w, h);

        // Subtle frostier vignette around window edges
        const edgeGrad = fogCtx.createRadialGradient(
            w * 0.5, h * 0.5, Math.min(w, h) * 0.25,
            w * 0.5, h * 0.5, Math.max(w, h) * 0.72
        );
        edgeGrad.addColorStop(0, 'rgba(255, 255, 255, 0)');
        edgeGrad.addColorStop(1, 'rgba(248, 251, 255, 0.32)');
        fogCtx.fillStyle = edgeGrad;
        fogCtx.fillRect(0, 0, w, h);

        // Soft organic cloudy steam patches (neutral white)
        const patchCount = w < 768 ? 14 : 24;
        for (let i = 0; i < patchCount; i++) {
            const px = Math.random() * w;
            const py = Math.random() * h;
            const pr = Math.random() * Math.min(w, h) * 0.24 + 80;
            const pg = fogCtx.createRadialGradient(px, py, 0, px, py, pr);
            pg.addColorStop(0, `rgba(255, 255, 255, ${Math.random() * 0.1 + 0.04})`);
            pg.addColorStop(1, 'rgba(255, 255, 255, 0)');
            fogCtx.fillStyle = pg;
            fogCtx.beginPath();
            fogCtx.arc(px, py, pr, 0, Math.PI * 2);
            fogCtx.fill();
        }

        // Delicate micro condensation droplets
        const dropletCount = w < 768 ? 75 : 160;
        for (let i = 0; i < dropletCount; i++) {
            const dx = Math.random() * w;
            const dy = Math.random() * h;
            const dr = Math.random() * 1.8 + 0.6;
            fogCtx.fillStyle = `rgba(255, 255, 255, ${Math.random() * 0.22 + 0.08})`;
            fogCtx.beginPath();
            fogCtx.arc(dx, dy, dr, 0, Math.PI * 2);
            fogCtx.fill();
        }
    }

    function renderFrostFrame() {
        fCtx.globalCompositeOperation = 'source-over';
        fCtx.globalAlpha = 1;
        fCtx.clearRect(0, 0, fW, fH);
        if (!frostActive || !isEffectEnabled('frostGlass') || currentProgress <= 0.002) return;

        // Draw neutral fog texture capped strictly at MAX_FROST_OPACITY
        fCtx.globalAlpha = Math.min(1, currentProgress) * MAX_FROST_OPACITY;
        fCtx.drawImage(fogSource, 0, 0);

        // Subtract wiped paths cleanly
        if (hasWipeMarks) {
            fCtx.globalCompositeOperation = 'destination-out';
            fCtx.globalAlpha = 1;
            fCtx.drawImage(wipeMask, 0, 0, fW, fH);
        }
        fCtx.globalCompositeOperation = 'source-over';
        fCtx.globalAlpha = 1;
    }

    function scheduleFrostRender() {
        if (frostRenderQueued) return;
        frostRenderQueued = true;
        requestAnimationFrame(() => {
            frostRenderQueued = false;
            renderFrostFrame();
        });
    }

    function clearFrost() {
        currentProgress = 0;
        hasWipeMarks = false;
        wipeFadeTicksLeft = 0;
        wipeCtx.clearRect(0, 0, wipeMask.width, wipeMask.height);
        fCtx.globalCompositeOperation = 'source-over';
        fCtx.globalAlpha = 1;
        fCtx.clearRect(0, 0, fW, fH);
    }

    function beginCondensation(forceRestart = true) {
        if (!isEffectEnabled('frostGlass')) {
            frostActive = false;
            clearFrost();
            return;
        }
        if (forceRestart || !frostActive) {
            clearFrost();
            frostStartedAt = performance.now();
            frostActive = true;
        }
    }

    function resizeFrost() {
        fW = Math.max(1, Math.round(window.innerWidth * FROST_SCALE));
        fH = Math.max(1, Math.round(window.innerHeight * FROST_SCALE));
        frostCanvas.width = fW;
        frostCanvas.height = fH;
        wipeMask.width = fW;
        wipeMask.height = fH;
        buildFogTexture(fW, fH);
        wipeCtx.clearRect(0, 0, wipeMask.width, wipeMask.height);
        hasWipeMarks = false;
        wipeFadeTicksLeft = 0;
        renderFrostFrame();
    }

    function wipeAt(x, y, radius) {
        const mx = x * maskScale;
        const my = y * maskScale;
        const mr = radius * maskScale;
        wipeCtx.save();
        wipeCtx.globalCompositeOperation = 'source-over';
        const grad = wipeCtx.createRadialGradient(mx, my, mr * 0.25, mx, my, mr);
        grad.addColorStop(0, 'rgba(255, 255, 255, 0.98)');
        grad.addColorStop(0.58, 'rgba(255, 255, 255, 0.78)');
        grad.addColorStop(0.84, 'rgba(255, 255, 255, 0.3)');
        grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
        wipeCtx.fillStyle = grad;
        wipeCtx.beginPath();
        wipeCtx.arc(mx, my, mr, 0, Math.PI * 2);
        wipeCtx.fill();
        wipeCtx.restore();
        hasWipeMarks = true;
        wipeFadeTicksLeft = 160;
    }

    function handleWipeMove(x, y) {
        if (!frostActive || !isEffectEnabled('frostGlass') || !document.body.classList.contains('profile-ready')) return;
        const now = performance.now();
        const radius = window.innerWidth < 768 ? 96 : 124;
        if (lastWipeX === null || now - lastMoveTime > 240) {
            wipeAt(x, y, radius);
        } else {
            const dx = x - lastWipeX;
            const dy = y - lastWipeY;
            const dist = Math.hypot(dx, dy);
            const step = Math.max(14, radius * 0.18);
            const steps = Math.max(1, Math.ceil(dist / step));
            for (let i = 1; i <= steps; i++) {
                wipeAt(lastWipeX + (dx * i) / steps, lastWipeY + (dy * i) / steps, radius);
            }
        }
        lastWipeX = x;
        lastWipeY = y;
        lastMoveTime = now;
        scheduleFrostRender();
    }

    window.addEventListener('mousemove', (e) => {
        handleWipeMove(e.clientX, e.clientY);
    }, { passive: true });

    window.addEventListener('touchstart', (e) => {
        if (!e.touches || !e.touches.length) return;
        lastWipeX = null;
        lastWipeY = null;
        handleWipeMove(e.touches[0].clientX, e.touches[0].clientY);
    }, { passive: true });

    window.addEventListener('touchmove', (e) => {
        if (!e.touches || !e.touches.length) return;
        handleWipeMove(e.touches[0].clientX, e.touches[0].clientY);
    }, { passive: true });

    window.addEventListener('touchend', () => {
        lastWipeX = null;
        lastWipeY = null;
    }, { passive: true });

    // Smooth ease-out condensation from 0% -> hard cap, plus gentle fade-back of wiped trails (zero color drift!)
    let fadeTick = 0;
    setInterval(() => {
        if (!frostActive || !isEffectEnabled('frostGlass') || !document.body.classList.contains('profile-ready')) return;
        fadeTick += 1;
        const elapsed = performance.now() - frostStartedAt;
        const linear = Math.min(1, elapsed / BUILDUP_MS);
        const eased = 1 - Math.pow(1 - linear, 2.2);
        let dirty = Math.abs(eased - currentProgress) > 0.002;
        currentProgress = eased;

        if (hasWipeMarks && fadeTick % 2 === 0) {
            wipeFadeTicksLeft -= 1;
            if (wipeFadeTicksLeft <= 0) {
                wipeCtx.clearRect(0, 0, wipeMask.width, wipeMask.height);
                hasWipeMarks = false;
                dirty = true;
            } else {
                wipeCtx.save();
                wipeCtx.globalCompositeOperation = 'destination-out';
                wipeCtx.fillStyle = 'rgba(0, 0, 0, 0.024)';
                wipeCtx.fillRect(0, 0, wipeMask.width, wipeMask.height);
                wipeCtx.restore();
                dirty = true;
            }
        }

        if (dirty) renderFrostFrame();
    }, 140);

    startFrostCondensation = beginCondensation;
    resizeFrost();
    window.addEventListener('resize', resizeFrost);
})();

// ============================================================
// AURORA
// ============================================================
const auroraCanvas = document.getElementById('aurora-canvas'); const actx = auroraCanvas.getContext('2d');
// Render aurora at 0.25x resolution (16x fewer pixels; identical soft look under blur(24px))
const AURORA_SCALE = 0.25;
function resizeAurora() {
    auroraCanvas.width = Math.max(160, Math.round(window.innerWidth * AURORA_SCALE));
    auroraCanvas.height = Math.max(90, Math.round(window.innerHeight * AURORA_SCALE));
}
resizeAurora(); auroraCanvas.style.filter = 'blur(24px)';
let auroraT = 0;
const defaultAuroraBands = readArray('effects.auroraBands', [ { y: 0.25, color1: [100,220,180], color2: [80,140,255], speed: 0.0008 }, { y: 0.35, color1: [160,100,255], color2: [100,200,200], speed: 0.0012 }, { y: 0.18, color1: [60,180,255], color2: [120,255,180], speed: 0.0006 } ]);
const xmasAuroraBands = [
    { y: 0.22, color1: [64, 214, 152], color2: [110, 200, 255], speed: 0.0008 },
    { y: 0.34, color1: [255, 92, 112], color2: [255, 208, 108], speed: 0.001 },
    { y: 0.16, color1: [90, 224, 255], color2: [96, 232, 168], speed: 0.00065 }
];
let lastAuroraFrame = 0;
function drawAurora(now) {
    if (!isEffectEnabled('aurora')) {
        actx.clearRect(0, 0, auroraCanvas.width, auroraCanvas.height);
        setTimeout(() => requestAnimationFrame(drawAurora), 500);
        return;
    }
    if (document.hidden) {
        setTimeout(() => requestAnimationFrame(drawAurora), 400);
        return;
    }
    requestAnimationFrame(drawAurora); if (now - lastAuroraFrame < 45) return; lastAuroraFrame = now;
    const w = auroraCanvas.width, h = auroraCanvas.height; actx.clearRect(0, 0, w, h);
    const activeBands = isEffectEnabled('christmasTheme') ? xmasAuroraBands : defaultAuroraBands;
    activeBands.forEach((band, bi) => {
        const bandY = h * band.y; const grad = actx.createLinearGradient(0, 0, w, 0);
        for (let xi = 0; xi <= 6; xi++) { const t2 = auroraT * band.speed + bi * 2 + xi * 0.8; const alpha = (Math.sin(t2) * 0.5 + 0.5) * 0.22; const c = xi % 2 === 0 ? band.color1 : band.color2; grad.addColorStop(xi/6, `rgba(${c[0]},${c[1]},${c[2]},${alpha})`); }
        const amp = (40 + bi * 15) * AURORA_SCALE; actx.beginPath(); actx.moveTo(0, bandY);
        for (let xi = 0; xi <= w; xi += 8) { const wx = xi / AURORA_SCALE; const wave = Math.sin(wx*0.006 + auroraT*0.001 + bi) * amp + Math.sin(wx*0.003 + auroraT*0.0007 + bi*2) * (amp*0.5); actx.lineTo(xi, bandY + wave); }
        actx.lineTo(w, 0); actx.lineTo(0, 0); actx.closePath(); actx.fillStyle = grad; actx.fill();
    });
    auroraT++;
}
requestAnimationFrame(drawAurora);

window.addEventListener('resize', () => { resizeRain(); resizeAurora(); pCanvas.width = window.innerWidth; pCanvas.height = window.innerHeight; });
// ============================================================
// TYPING VÀ MỞ ZOOM AVATAR
// ============================================================
const nameText = readData('profile.name', "Duy Lâm - Dylanz");
const nameEl = document.getElementById('typing-name');
let typingStarted = false;

function typeWriter(text, element, speed) {
    if (typingStarted) return;
    typingStarted = true;
    if (!isEffectEnabled('typing')) {
        element.textContent = text;
        return;
    }
    let i = 0, deleting = false;
    const cur = '<span class="typing-cursor">|</span>';

    function tick() {
        if (!isEffectEnabled('typing')) {
            element.textContent = text;
            return;
        }
        if (!deleting) {
            element.innerHTML = text.substring(0, i) + cur;
            if (i < text.length) {
                i++;
                setTimeout(tick, speed);
            } else {
                setTimeout(() => { deleting = true; tick(); }, 4000);
            }
        } else {
            element.innerHTML = text.substring(0, i) + cur;
            if (i > 0) {
                i--;
                setTimeout(tick, speed * 0.45);
            } else {
                deleting = false;
                setTimeout(tick, 500);
            }
        }
    }
    tick();
}

function revealText(event) {
    event.stopPropagation();
    const textEl = document.getElementById('intro-text');
    if (!textEl.classList.contains('revealed')) {
        createParticles(event.clientX, event.clientY);
        createParticles(event.clientX + 30, event.clientY - 30);
        textEl.classList.add('revealed');
    }
}

// Logic Mở Zoom Update: thêm init ảnh trôi nổi
function openZoom(event) { 
    event.stopPropagation(); 
    document.getElementById('zoom-overlay').classList.add('active'); 
    document.getElementById('zoom-clone').classList.add('active'); 
    document.getElementById('zoom-bio').classList.add('active'); 
}

// Logic Đóng Zoom Update: đóng luôn ảnh trôi nổi
function closeZoom() { 
    document.getElementById('zoom-overlay').classList.remove('active'); 
    document.getElementById('zoom-clone').classList.remove('active'); 
    document.getElementById('zoom-bio').classList.remove('active'); 
}

// ============================================================
// MUSIC PLAYER
// ============================================================
const songs = readArray('songs', [
    { name: "Đường tôi chở em về - Bùi Trường Linh",  src: "music/music.mp3",  img: "musicpt/musicpt.png"  },
    { name: "Tiny love - Thịnh Suy",                  src: "music/music2.mp3", img: "musicpt/musicpt2.png" },
    { name: "3107 - W/n ft. Nâu, Duongg",             src: "music/music3.mp3", img: "musicpt/musicpt3.png" },
    { name: "So Well (Ver mới) - Ân Ngờ",             src: "music/music4.mp3", img: "musicpt/musicpt4.png" },
    { name: "Váy hoa nhí - Minh Châu",                src: "music/music5.mp3", img: "musicpt/musicpt5.png" },
]);

let index = 0, isLooping = false;
const audio = document.getElementById('audio');
const playBtn = document.getElementById('play'), nextBtn = document.getElementById('next');
const prevBtn = document.getElementById('prev'), loopBtn = document.getElementById('loop');
const overlay = document.getElementById('overlay'), card = document.getElementById('profile-card');
const diskImg = document.getElementById('disk-img');
const playlistPopover = document.getElementById('playlist-popover');
const playlistList = document.getElementById('playlist-list');
const playlistClose = document.getElementById('playlist-close');
const progFill = document.getElementById('prog-fill'), songNameContainer = document.getElementById('song-name-container');

const AUDIO_VOLUME_KEY = 'holyfox-audio-volume-v1';
const DEFAULT_AUDIO_VOLUME = 0.65; // Clean digital headroom so loud MP3 masters never clip/crackle at 1.0
let audioVolume = (() => {
    try {
        const saved = Number(localStorage.getItem(AUDIO_VOLUME_KEY));
        if (Number.isFinite(saved) && saved >= 0 && saved <= 1) return saved;
    } catch {}
    return DEFAULT_AUDIO_VOLUME;
})();
let lastNonZeroVolume = audioVolume > 0.05 ? audioVolume : DEFAULT_AUDIO_VOLUME;
const volSlider = document.getElementById('vol-slider');
const volMuteBtn = document.getElementById('vol-mute');

const audioPool = new Array(songs.length).fill(null);
let currentAudio = null;

function syncVolumeUi() {
    if (volSlider) volSlider.value = String(Math.round(audioVolume * 100));
    if (volMuteBtn) {
        const icon = audioVolume <= 0.001
            ? 'fa-volume-xmark'
            : (audioVolume < 0.45 ? 'fa-volume-low' : 'fa-volume-high');
        volMuteBtn.innerHTML = `<i class="fa-solid ${icon}"></i>`;
    }
}

function setPlayerVolume(nextVol, persist = true) {
    const clamped = Math.max(0, Math.min(1, Number(nextVol)));
    if (!Number.isFinite(clamped)) return;
    audioVolume = clamped;
    if (clamped > 0.02) lastNonZeroVolume = clamped;
    audioPool.filter(Boolean).forEach(a => { a.volume = audioVolume; });
    if (currentAudio) currentAudio.volume = audioVolume;
    syncVolumeUi();
    if (persist) {
        try { localStorage.setItem(AUDIO_VOLUME_KEY, audioVolume.toFixed(2)); } catch {}
    }
}

syncVolumeUi();

if (volSlider) {
    volSlider.addEventListener('click', (e) => e.stopPropagation());
    volSlider.addEventListener('pointerdown', (e) => e.stopPropagation());
    volSlider.addEventListener('input', (e) => {
        e.stopPropagation();
        setPlayerVolume(Number(e.target.value) / 100, true);
    });
}
if (volMuteBtn) {
    volMuteBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        setPlayerVolume(audioVolume > 0.001 ? 0 : lastNonZeroVolume, true);
    });
}

function handleAudioEnded() {
    if (!isLooping) {
        index = (index + 1) % songs.length;
        load(index);
        safePlay();
    }
}

function getAudio(i) {
    if (!audioPool[i]) {
        const a = new Audio();
        a.preload = 'none';
        a.loop = isLooping;
        a.volume = audioVolume;
        a.addEventListener('ended', handleAudioEnded);
        a.addEventListener('timeupdate', () => { if (a === currentAudio) syncProgressUi(); });
        a.addEventListener('loadedmetadata', () => { if (a === currentAudio) syncProgressUi(); });
        a.addEventListener('durationchange', () => { if (a === currentAudio) syncProgressUi(); });
        audioPool[i] = a;
    }

    if (!audioPool[i].src) audioPool[i].src = songs[i].src;
    audioPool[i].volume = audioVolume;
    return audioPool[i];
}

function updatePlaylistActive() { if (!playlistList) return; playlistList.querySelectorAll('.playlist-item').forEach((btn, i) => { btn.classList.toggle('active', i === index); }); }
function renderPlaylist() { if (!playlistList) return; playlistList.innerHTML = songs.map((song, i) => ` <button class="playlist-item hover-target ${i === index ? 'active' : ''}" type="button" data-index="${i}"> <img class="playlist-thumb" src="${song.img}" alt="Ảnh bài ${i + 1}"> <span class="playlist-meta"> <span class="playlist-song-name">${song.name}</span> <span class="playlist-song-sub">Track ${String(i + 1).padStart(2, '0')}</span> </span> <i class="fa-solid fa-play playlist-now"></i> </button> `).join(''); }
function togglePlaylist(forceState) { if (!playlistPopover) return; const shouldOpen = typeof forceState === 'boolean' ? forceState : !playlistPopover.classList.contains('open'); playlistPopover.classList.toggle('open', shouldOpen); diskImg.classList.toggle('playlist-open', shouldOpen); }
renderPlaylist();

function load(i) {
    diskImg.style.transition = 'opacity 0.25s ease, transform 0.25s ease'; diskImg.style.opacity = '0'; diskImg.style.transform = 'scale(0.85) rotate(-10deg)';
    const prev = currentAudio;
    currentAudio = getAudio(i);
    currentAudio.loop = isLooping;
    currentAudio.volume = audioVolume;
    try { currentAudio.currentTime = 0; } catch (error) {}
    lastProgress = -1;
    progFill.style.width = '0%';
    if (timeCurEl) timeCurEl.textContent = '0:00';
    if (timeDurEl) timeDurEl.textContent = fmtTime(currentAudio.duration);
    if (prev && prev !== currentAudio) {
        prev.pause();
        try { prev.currentTime = 0; } catch (error) {}
    }
    setTimeout(() => { diskImg.src = songs[i].img; diskImg.style.opacity = '1'; diskImg.style.transform = ''; diskImg.style.transition = ''; }, 260);
    songNameContainer.style.transition = 'opacity 0.2s ease, transform 0.2s ease'; songNameContainer.style.opacity = '0'; songNameContainer.style.transform = 'translateX(-12px)';
    setTimeout(() => {
        const name = songs[i].name; songNameContainer.innerHTML = name.length > 15 ? `<span class="song-title scrolling-text">${name}</span>` : `<span class="song-title">${name}</span>`;
        songNameContainer.style.transform = 'translateX(12px)'; setTimeout(() => { songNameContainer.style.transition = 'opacity 0.25s ease, transform 0.25s cubic-bezier(0.34,1.56,0.64,1)'; songNameContainer.style.opacity = '1'; songNameContainer.style.transform = 'translateX(0)'; }, 20);
    }, 220);
    updatePlaylistActive();
}

let userPausedAudio = false;
let pendingAutoplayRetry = false;

function armAutoplayRetry() {
    if (pendingAutoplayRetry || userPausedAudio) return;
    pendingAutoplayRetry = true;
    const retry = () => {
        pendingAutoplayRetry = false;
        document.removeEventListener('pointerdown', retry, true);
        document.removeEventListener('keydown', retry, true);
        if (!userPausedAudio && currentAudio && currentAudio.paused) safePlay();
    };
    document.addEventListener('pointerdown', retry, { capture: true, once: true, passive: true });
    document.addEventListener('keydown', retry, { capture: true, once: true, passive: true });
}

function setPlaying(playing) { if (playing) { playBtn.innerHTML = '<i class="fa-solid fa-pause"></i>'; diskImg.classList.add('playing'); } else { playBtn.innerHTML = '<i class="fa-solid fa-play"></i>'; diskImg.classList.remove('playing'); } }
function safePlay() {
    userPausedAudio = false;
    if (!currentAudio) load(index);
    if (!currentAudio) return;
    currentAudio.preload = 'auto';
    diskImg.style.opacity = '0.75';
    const playPromise = currentAudio.play();
    if (playPromise && typeof playPromise.then === 'function') {
        playPromise
            .then(() => {
                diskImg.style.opacity = '1';
                setPlaying(true);
            })
            .catch(() => {
                diskImg.style.opacity = '1';
                setPlaying(false);
                armAutoplayRetry();
            });
    } else {
        diskImg.style.opacity = '1';
        setPlaying(true);
    }
}

// Warm up first track so playback starts instantaneously on entry click
if (songs.length > 0) {
    const firstTrack = getAudio(0);
    firstTrack.preload = 'auto';
}

let startCardPetsEntrance = () => {};

let hasEnteredProfile = false;
overlay.addEventListener('click', () => {
    if (hasEnteredProfile) return;
    hasEnteredProfile = true;
    overlay.style.pointerEvents = 'none';
    overlay.style.opacity = 0;
    // Start music synchronously inside the click gesture so browsers allow instant autoplay
    load(index);
    safePlay();
    setTimeout(() => { overlay.style.visibility = 'hidden'; card.style.display = 'block'; document.body.classList.add('profile-ready'); startFrostCondensation(true); playProfileCardEffect(true); startCardPetsEntrance(); activateAnimatedBackground(); typeWriter(nameText, nameEl, 100); }, 800);
});

// ============================================================
// INTERACTIVE DUAL PETS: YASUO & MORDEKAISER (4x8 SPRITES + PARACHUTE/BALLOONS + 4-WALL PHYSICS)
// ============================================================
(function initInteractivePets() {
    const profileCard = document.getElementById('profile-card');
    if (!profileCard) return;

    const layer = document.createElement('div');
    layer.id = 'yasuo-pet-layer';
    document.body.appendChild(layer);

    // 4 columns x 8 rows in pets/yasuo.png and pets/mordekaiser.png
    const ROW = { IDLE: 0, WALK: 1, RUN: 2, SLEEP: 3, WAVE: 4, HANG: 5, SPECIAL1: 6, SPECIAL2: 7 };
    const getPetSize = () => (window.innerWidth <= 768 ? 70 : 86);

    const PARACHUTE_SVG = `<svg viewBox="0 0 76 62" width="76" height="62" xmlns="http://www.w3.org/2000/svg">
        <path d="M6 30 C10 6, 66 6, 70 30 Z" fill="#ff5e6c" stroke="#1b1f2a" stroke-width="2.5"/>
        <path d="M22 29 C24 10, 52 10, 54 29 Z" fill="#ffd166" stroke="#1b1f2a" stroke-width="2"/>
        <path d="M33 29 C34 11, 42 11, 43 29 Z" fill="#7ce8ff"/>
        <path d="M10 30 L34 58 M24 30 L36 58 M52 30 L40 58 M66 30 L42 58" stroke="#e9f2ff" stroke-width="1.6" stroke-linecap="round"/>
    </svg>`;

    const BALLOONS_SVG = `<svg viewBox="0 0 76 68" width="76" height="68" xmlns="http://www.w3.org/2000/svg">
        <path d="M22 34 Q30 48 38 64 M38 28 Q38 46 38 64 M54 34 Q46 48 38 64" stroke="#eef5ff" stroke-width="1.6" fill="none" stroke-linecap="round"/>
        <ellipse cx="21" cy="21" rx="12" ry="14" fill="#ff5e6c" stroke="#1b1f2a" stroke-width="2.2"/>
        <ellipse cx="17" cy="16" rx="3" ry="5" fill="rgba(255,255,255,0.45)"/>
        <ellipse cx="55" cy="21" rx="12" ry="14" fill="#5ce69a" stroke="#1b1f2a" stroke-width="2.2"/>
        <ellipse cx="51" cy="16" rx="3" ry="5" fill="rgba(255,255,255,0.45)"/>
        <ellipse cx="38" cy="16" rx="13" ry="15" fill="#70dcff" stroke="#1b1f2a" stroke-width="2.2"/>
        <ellipse cx="34" cy="11" rx="3.2" ry="5.2" fill="rgba(255,255,255,0.5)"/>
    </svg>`;

    const BOOMBOX_SVG = `<svg viewBox="0 0 32 24" width="30" height="24" xmlns="http://www.w3.org/2000/svg" shape-rendering="crispEdges">
        <rect x="8" y="2" width="16" height="2" fill="#2c2f38"/>
        <rect x="7" y="4" width="2" height="4" fill="#2c2f38"/>
        <rect x="23" y="4" width="2" height="4" fill="#2c2f38"/>
        <rect x="2" y="7" width="28" height="15" rx="2" fill="#d93240"/>
        <rect x="3" y="8" width="26" height="3" fill="#ff5e6c"/>
        <rect x="4" y="12" width="8" height="8" fill="#1e222b"/>
        <rect x="5" y="13" width="6" height="6" fill="#3a4152"/>
        <rect x="7" y="15" width="2" height="2" fill="#ffd166"/>
        <rect x="20" y="12" width="8" height="8" fill="#1e222b"/>
        <rect x="21" y="13" width="6" height="6" fill="#3a4152"/>
        <rect x="23" y="15" width="2" height="2" fill="#ffd166"/>
        <rect x="13" y="13" width="6" height="5" fill="#232833"/>
        <rect x="14" y="14" width="4" height="2" fill="#7be8ff"/>
    </svg>`;

    function spawnProp(symbol, px, py, color = '#fff') {
        const el = document.createElement('div');
        el.className = 'yasuo-prop-pop';
        el.textContent = symbol;
        el.style.left = `${px}px`;
        el.style.top = `${py}px`;
        el.style.color = color;
        document.body.appendChild(el);
        setTimeout(() => el.remove(), 920);
    }

    function spawnMusicNote(px, py) {
        const notes = ['♪', '♫', '♬'];
        const el = document.createElement('div');
        el.className = 'yasuo-note-float';
        el.textContent = notes[Math.floor(Math.random() * notes.length)];
        el.style.left = `${px + (Math.random() * 18 - 9)}px`;
        el.style.top = `${py}px`;
        el.style.setProperty('--drift', `${Math.round((Math.random() - 0.5) * 34)}px`);
        document.body.appendChild(el);
        setTimeout(() => el.remove(), 1380);
    }

    function releaseLandingGear(svgHtml, px, py) {
        const el = document.createElement('div');
        el.className = 'pet-gear-release';
        el.innerHTML = svgHtml;
        el.style.left = `${px}px`;
        el.style.top = `${py}px`;
        el.style.setProperty('--drift', `${Math.round((Math.random() - 0.5) * 60)}px`);
        el.style.setProperty('--spin', `${Math.round((Math.random() - 0.5) * 34)}deg`);
        document.body.appendChild(el);
        setTimeout(() => el.remove(), 1380);
    }

    function isMusicPlaying() {
        return Boolean(currentAudio && !currentAudio.paused && !currentAudio.ended);
    }

    let cachedSurfaces = null;
    let cachedSurfacesAt = 0;
    let cachedSurfacesSize = 0;

    function computeSurfaces(size) {
        const vw = window.innerWidth;
        const vh = window.innerHeight;
        const floor = {
            id: 'floor',
            minX: size * 0.5 + 8,
            maxX: Math.max(size * 0.5 + 10, vw - size * 0.5 - 8),
            y: vh - size + 3
        };
        const rect = profileCard.getBoundingClientRect();
        let cardSurface = null;
        if (rect && rect.width >= 100 && rect.height >= 80 && rect.top >= size * 0.4 && rect.top < vh - size * 0.5) {
            const pad = Math.min(34, rect.width * 0.12);
            cardSurface = {
                id: 'card',
                minX: rect.left + pad,
                maxX: rect.right - pad,
                y: rect.top - size + 6,
                rect
            };
        }
        const discordEl = document.getElementById('discord-strip');
        let discordSurface = null;
        if (discordEl) {
            const dRect = discordEl.getBoundingClientRect();
            if (dRect && dRect.width >= 100 && dRect.height >= 40 && dRect.top >= size * 0.45 && dRect.top < vh - size * 0.45) {
                const dPad = Math.min(26, dRect.width * 0.1);
                discordSurface = {
                    id: 'discord',
                    minX: dRect.left + dPad,
                    maxX: dRect.right - dPad,
                    y: dRect.top - size + 8,
                    rect: dRect
                };
            }
        }
        return { floor, card: cardSurface, discord: discordSurface, vw, vh };
    }

    function getSurfaces(size, force = false) {
        const now = performance.now();
        if (!force && cachedSurfaces && cachedSurfacesSize === size && now - cachedSurfacesAt < 350) {
            return cachedSurfaces;
        }
        cachedSurfaces = computeSurfaces(size);
        cachedSurfacesAt = now;
        cachedSurfacesSize = size;
        return cachedSurfaces;
    }

    window.addEventListener('resize', () => { cachedSurfaces = null; }, { passive: true });
    window.addEventListener('scroll', () => { cachedSurfaces = null; }, { passive: true });

    function spawnBrawlCloud(px, py) {
        const cloud = document.createElement('div');
        cloud.className = 'pet-brawl-cloud';
        cloud.style.left = `${px}px`;
        cloud.style.top = `${py}px`;
        document.body.appendChild(cloud);
        setTimeout(() => cloud.remove(), 560);
    }

    function createPet(cfg) {
        const wrap = document.createElement('div');
        wrap.className = 'yasuo-pet-wrap';
        wrap.style.visibility = 'hidden';

        const gear = document.createElement('div');
        gear.className = 'pet-gear';
        const gearSvg = cfg.gear === 'none' ? '' : (cfg.gear === 'parachute' ? PARACHUTE_SVG : BALLOONS_SVG);
        gear.innerHTML = gearSvg;

        const sprite = document.createElement('div');
        sprite.className = cfg.pixelArt ? 'yasuo-sprite pixel-pet' : 'yasuo-sprite';
        sprite.style.backgroundImage = `url('${cfg.sheet}')`;

        const boombox = document.createElement('div');
        boombox.className = 'yasuo-boombox';
        boombox.innerHTML = BOOMBOX_SVG;

        wrap.append(gear, sprite, boombox);
        layer.appendChild(wrap);

        return {
            ...cfg,
            canFly: Boolean(cfg.canFly),
            wrap,
            gearEl: gear,
            sprite,
            boombox,
            gearSvg,
            x: window.innerWidth * cfg.startRatio,
            y: -140,
            vx: 0,
            vy: 0,
            facing: cfg.initialFacing,
            surfaceId: cfg.preferredSurface,
            state: 'waiting', // waiting | descending | fly | flyBeam | landing | idle | walk | run | sleep | wave | special1 | special2 | fight | grabbed | thrown
            stateUntil: 0,
            animTime: Math.random() * 10,
            swayPhase: Math.random() * Math.PI * 2,
            lastNoteAt: 0,
            dragTilt: 0,
            squash: 0,
            baseX: 0,
            flyTargetX: 0,
            flyTargetY: 0,
            hoverBaseY: 0,
            flySparkAt: 0,
            nearTime: 0,
            fightCooldownUntil: 0,
            fightCenterX: 0,
            fightUntil: 0,
            fightLastSparkAt: 0,
            lungeX: 0
        };
    }

    const pets = [
        createPet({
            id: 'yasuo',
            sheet: 'pets/yasuo.png?v=3',
            gear: 'parachute',
            preferredSurface: 'card',
            landingPos: 0.28,
            startRatio: 0.42,
            launchDelayMs: 250,
            initialFacing: 1,
            musicRow: ROW.WAVE,
            clickRows: [ROW.SPECIAL1, ROW.SPECIAL2, ROW.WAVE],
            fightEmoji: '🌪️',
            pixelArt: false
        }),
        createPet({
            id: 'gojo',
            sheet: 'pets/gojo.png',
            gear: 'parachute',
            preferredSurface: 'card',
            landingPos: 0.72,
            startRatio: 0.58,
            launchDelayMs: 650,
            initialFacing: -1,
            musicRow: ROW.WAVE,
            clickRows: [ROW.SPECIAL1, ROW.SPECIAL2, ROW.WAVE],
            fightEmoji: '🟣',
            pixelArt: false
        }),
        createPet({
            id: 'itadori',
            sheet: 'pets/itadori.png?v=3',
            gear: 'parachute',
            preferredSurface: 'discord',
            landingPos: 0.52,
            startRatio: 0.5,
            launchDelayMs: 1050,
            initialFacing: 1,
            musicRow: ROW.WAVE,
            clickRows: [ROW.SPECIAL1, ROW.SPECIAL2, ROW.WAVE],
            fightEmoji: '⚡',
            pixelArt: false
        }),
        createPet({
            id: 'mordekaiser',
            sheet: 'pets/mordekaiser.png',
            gear: 'balloons',
            preferredSurface: 'floor',
            landingPos: 0.22,
            startRatio: 0.25,
            launchDelayMs: 1450,
            initialFacing: 1,
            musicRow: ROW.SPECIAL1,
            clickRows: [ROW.SPECIAL1, ROW.SPECIAL2, ROW.WAVE],
            fightEmoji: '💥',
            pixelArt: false
        }),
        createPet({
            id: 'snowman',
            sheet: 'pets/snowman.png',
            gear: 'balloons',
            preferredSurface: 'floor',
            landingPos: 0.78,
            startRatio: 0.75,
            launchDelayMs: 1850,
            initialFacing: -1,
            musicRow: ROW.SPECIAL2,
            clickRows: [ROW.SPECIAL1, ROW.SPECIAL2, ROW.WAVE],
            fightEmoji: '❄️',
            pixelArt: true
        }),
        createPet({
            id: 'ufo',
            sheet: 'pets/ufo.png',
            gear: 'none',
            canFly: true,
            preferredSurface: 'floor',
            landingPos: 0.5,
            startRatio: 0.84,
            launchDelayMs: 500,
            initialFacing: -1,
            musicRow: ROW.SPECIAL2,
            clickRows: [ROW.SPECIAL1, ROW.SPECIAL2, ROW.WAVE],
            fightEmoji: '🛸',
            pixelArt: true
        })
    ];

    function setSpriteCell(pet, row, col) {
        const colPct = (col / 3) * 100;
        const rowPct = (row / 7) * 100;
        pet.sprite.style.backgroundPosition = `${colPct}% ${rowPct}%`;
    }

    function resolveSurfaceById(surfaces, id) {
        if (id === 'card' && surfaces.card) return surfaces.card;
        if (id === 'discord' && surfaces.discord) return surfaces.discord;
        return surfaces.floor;
    }

    function pickFlightTarget(pet, surfaces, size) {
        const padX = size * 0.6 + 18;
        const minX = padX;
        const maxX = Math.max(minX + 10, surfaces.vw - padX);
        const minY = 26;
        const maxY = Math.max(minY + 20, surfaces.vh - size - 68);
        pet.flyTargetX = minX + Math.random() * (maxX - minX);
        pet.flyTargetY = minY + Math.random() * (maxY - minY);
    }

    function startFlying(pet, surfaces, size, now) {
        pet.state = 'fly';
        pet.nearTime = 0;
        pet.boombox.classList.remove('show');
        pickFlightTarget(pet, surfaces, size);
        pet.stateUntil = now + 4200 + Math.random() * 4400;
    }

    function hidePet(pet) {
        if (activePet === pet) {
            activePet = null;
            pointerId = null;
            dragging = false;
        }
        pet.state = 'waiting';
        pet.vx = 0;
        pet.vy = 0;
        pet.nearTime = 0;
        pet.dragTilt = 0;
        pet.wrap.style.visibility = 'hidden';
        pet.gearEl.classList.remove('active');
        pet.boombox.classList.remove('show');
    }

    function launchPetEntrance(pet) {
        if (!isPetEnabled(pet.id)) {
            hidePet(pet);
            return;
        }
        const size = getPetSize();
        const surfaces = getSurfaces(size, true);
        if (pet.canFly) {
            pet.x = surfaces.vw * (pet.startRatio ?? 0.84);
            pet.y = -size - 24;
            pet.vx = -60;
            pet.vy = 55;
            pet.wrap.style.visibility = 'visible';
            startFlying(pet, surfaces, size, performance.now());
            spawnProp('🛸', Math.min(surfaces.vw - 36, Math.max(36, pet.x)), 28, '#8ee8ff');
            return;
        }
        const target = resolveSurfaceById(surfaces, pet.preferredSurface);
        pet.surfaceId = target.id;
        pet.baseX = target.minX + (target.maxX - target.minX) * (pet.landingPos ?? 0.5);
        pet.x = pet.baseX;
        pet.y = -size - 48;
        pet.vx = 0;
        pet.vy = pet.gear === 'parachute' ? 92 : 78;
        pet.state = 'descending';
        pet.wrap.style.visibility = 'visible';
        pet.gearEl.classList.add('active');
    }

    let entranceTriggered = false;
    startCardPetsEntrance = () => {
        if (entranceTriggered) return;
        entranceTriggered = true;
        pets.forEach(pet => {
            if (!isPetEnabled(pet.id)) {
                hidePet(pet);
                return;
            }
            setTimeout(() => {
                if (isPetEnabled(pet.id) && pet.state === 'waiting') launchPetEntrance(pet);
            }, pet.launchDelayMs);
        });
    };

    syncInteractivePetsVisibility = () => {
        const ready = entranceTriggered && document.body.classList.contains('profile-ready');
        pets.forEach(pet => {
            if (!isPetEnabled(pet.id)) {
                hidePet(pet);
            } else if (ready && pet.state === 'waiting') {
                launchPetEntrance(pet);
            }
        });
    };

    function pickNextState(pet, now, surface, surfaces, size) {
        if (pet.canFly && Math.random() < 0.36) {
            startFlying(pet, surfaces, size, now);
            pet.vy = -120;
            spawnProp('💨', pet.x, pet.y + size * 0.72, '#9ee8ff');
            return;
        }
        const roll = Math.random();
        if (isMusicPlaying() && roll < 0.36) {
            pet.state = pet.musicRow === ROW.SPECIAL1 ? 'special1' : (pet.musicRow === ROW.SPECIAL2 ? 'special2' : 'wave');
            pet.vx = 0;
            pet.stateUntil = now + 4000 + Math.random() * 2800;
            return;
        }
        if (roll < 0.24) {
            pet.state = 'idle';
            pet.vx = 0;
            pet.stateUntil = now + 1800 + Math.random() * 2400;
        } else if (roll < 0.54) {
            pet.state = 'walk';
            const span = surface.maxX - surface.minX;
            if (pet.x < surface.minX + span * 0.2) pet.facing = 1;
            else if (pet.x > surface.maxX - span * 0.2) pet.facing = -1;
            else pet.facing = Math.random() < 0.5 ? -1 : 1;
            pet.vx = pet.facing * (48 + Math.random() * 26);
            pet.stateUntil = now + 2200 + Math.random() * 2800;
        } else if (roll < 0.72) {
            pet.state = 'run';
            const span = surface.maxX - surface.minX;
            if (pet.x < surface.minX + span * 0.25) pet.facing = 1;
            else if (pet.x > surface.maxX - span * 0.25) pet.facing = -1;
            else pet.facing = Math.random() < 0.5 ? -1 : 1;
            pet.vx = pet.facing * (128 + Math.random() * 44);
            pet.stateUntil = now + 1200 + Math.random() * 1400;
        } else if (roll < 0.84) {
            pet.state = 'sleep';
            pet.vx = 0;
            pet.stateUntil = now + 3800 + Math.random() * 3200;
        } else if (roll < 0.92) {
            pet.state = 'special1';
            pet.vx = 0;
            pet.stateUntil = now + 1900 + Math.random() * 1200;
        } else {
            pet.state = 'special2';
            pet.vx = 0;
            pet.stateUntil = now + 1800 + Math.random() * 1000;
        }
    }

    // Shared drag / throw pointer tracking across both pets
    let activePet = null;
    let pointerId = null;
    let dragging = false;
    let downX = 0;
    let downY = 0;
    let dragOffsetX = 0;
    let dragOffsetY = 0;
    let lastPx = 0;
    let lastPy = 0;
    let lastPTime = 0;
    let velHistX = 0;
    let velHistY = 0;

    function findPetAt(clientX, clientY) {
        if (!isEffectEnabled('cardPet') || !document.body.classList.contains('profile-ready')) return null;
        const size = getPetSize();
        for (let i = pets.length - 1; i >= 0; i--) {
            const p = pets[i];
            if (p.state === 'waiting' || !isPetEnabled(p.id)) continue;
            const left = p.x - size / 2;
            const top = p.y;
            if (clientX >= left - 6 && clientX <= left + size + 6 && clientY >= top - 4 && clientY <= top + size + 6) {
                return p;
            }
        }
        return null;
    }

    window.addEventListener('pointerdown', (e) => {
        if (e.button !== undefined && e.button !== 0 && e.pointerType === 'mouse') return;
        const hit = findPetAt(e.clientX, e.clientY);
        if (!hit) return;
        activePet = hit;
        pointerId = e.pointerId;
        dragging = false;
        downX = e.clientX;
        downY = e.clientY;
        lastPx = e.clientX;
        lastPy = e.clientY;
        lastPTime = performance.now();
        velHistX = 0;
        velHistY = 0;
        dragOffsetX = hit.x - e.clientX;
        dragOffsetY = hit.y - e.clientY;
    }, { passive: true });

    window.addEventListener('pointermove', (e) => {
        if (!activePet || e.pointerId !== pointerId) return;
        const now = performance.now();
        const dist = Math.hypot(e.clientX - downX, e.clientY - downY);
        if (!dragging && dist > 8) {
            dragging = true;
            if (activePet.state === 'descending') {
                activePet.gearEl.classList.remove('active');
                releaseLandingGear(activePet.gearSvg, activePet.x, activePet.y - 44);
            }
            activePet.state = 'grabbed';
            activePet.vx = 0;
            activePet.vy = 0;
            activePet.boombox.classList.remove('show');
            spawnProp('❗', activePet.x, activePet.y - 4, '#ffd166');
        }
        if (dragging) {
            const dt = Math.max(0.008, (now - lastPTime) / 1000);
            const size = getPetSize();
            const dx = e.clientX - lastPx;
            const dy = e.clientY - lastPy;
            activePet.x = Math.max(size * 0.5, Math.min(window.innerWidth - size * 0.5, e.clientX + dragOffsetX));
            activePet.y = Math.max(4, Math.min(window.innerHeight - size + 3, e.clientY + dragOffsetY));
            // Smooth throw velocity estimator
            velHistX = velHistX * 0.45 + (dx / dt) * 0.55;
            velHistY = velHistY * 0.45 + (dy / dt) * 0.55;
            activePet.dragTilt = Math.max(-28, Math.min(28, dx * 1.8));
            if (Math.abs(dx) > 1.5) activePet.facing = dx > 0 ? 1 : -1;
            lastPx = e.clientX;
            lastPy = e.clientY;
            lastPTime = now;
        }
    }, { passive: true });

    function endPetPointer(e) {
        if (!activePet || (e && e.pointerId !== undefined && e.pointerId !== pointerId)) return;
        const pet = activePet;
        activePet = null;
        pointerId = null;
        if (dragging) {
            dragging = false;
            pet.vx = Math.max(-1350, Math.min(1350, velHistX));
            pet.vy = Math.max(-1200, Math.min(1100, velHistY));
            pet.dragTilt = 0;
            pet.state = 'thrown';
        } else {
            if (pet.state === 'descending') {
                // Clicking parachute/balloons mid-air pops them early and drops the pet!
                pet.gearEl.classList.remove('active');
                releaseLandingGear(pet.gearSvg, pet.x, pet.y - 44);
                spawnProp('💥', pet.x, pet.y - 24, '#ffd166');
                pet.state = 'thrown';
                pet.vy = 60;
                return;
            }
            const now = performance.now();
            if (pet.canFly && (pet.state === 'fly' || pet.state === 'flyBeam' || pet.state === 'landing')) {
                pet.vx = 0;
                pet.vy = 0;
                pet.hoverBaseY = pet.y;
                pet.state = 'flyBeam';
                pet.stateUntil = now + 2200;
                spawnProp('🛸', pet.x, pet.y - 6, '#ffe066');
                return;
            }
            const pick = pet.clickRows[Math.floor(Math.random() * pet.clickRows.length)];
            pet.vx = 0;
            pet.state = pick === ROW.WAVE ? 'wave' : (pick === ROW.SPECIAL1 ? 'special1' : 'special2');
            pet.stateUntil = now + 1850;
            const icon = pick === ROW.WAVE ? '✨' : (pet.fightEmoji || '⚡');
            spawnProp(icon, pet.x + pet.facing * 12, pet.y + 4, '#8ee8ff');
        }
    }

    window.addEventListener('pointerup', endPetPointer, { passive: true });
    window.addEventListener('pointercancel', endPetPointer, { passive: true });

    let lastTs = performance.now();

    function isGroundedBrawlCandidate(pet, now) {
        return (
            isPetEnabled(pet.id) &&
            pet.state !== 'waiting' &&
            pet.state !== 'descending' &&
            pet.state !== 'fly' &&
            pet.state !== 'flyBeam' &&
            pet.state !== 'landing' &&
            pet.state !== 'grabbed' &&
            pet.state !== 'thrown' &&
            pet.state !== 'sleep' &&
            pet.state !== 'fight' &&
            now >= pet.fightCooldownUntil
        );
    }

    function updateBrawlDetection(now, dt, size) {
        const candidates = pets.filter(p => isGroundedBrawlCandidate(p, now));
        const proximityDist = size * 1.15; // ~95px desktop, ~80px mobile

        candidates.forEach(pet => {
            const nearby = candidates.filter(other =>
                other !== pet &&
                other.surfaceId === pet.surfaceId &&
                Math.abs(other.x - pet.x) <= proximityDist
            );
            if (nearby.length >= 1) {
                pet.nearTime += dt;
            } else {
                pet.nearTime = Math.max(0, pet.nearTime - dt * 1.6);
            }
        });

        // Trigger brawl whenever >= 2 pets (excluding Oneko) stay close together for ~2.3s
        const trigger = candidates.find(p => p.nearTime >= 2.3);
        if (!trigger) return;

        const fighters = candidates.filter(other =>
            other.surfaceId === trigger.surfaceId &&
            Math.abs(other.x - trigger.x) <= proximityDist * 1.35
        );
        if (fighters.length < 2) return;

        const centerX = fighters.reduce((sum, f) => sum + f.x, 0) / fighters.length;
        const duration = 3400;

        fighters.forEach((f, idx) => {
            f.state = 'fight';
            f.vx = 0;
            f.nearTime = 0;
            f.fightCenterX = centerX;
            f.fightUntil = now + duration;
            f.fightLastSparkAt = now - 200;
            f.boombox.classList.remove('show');
            if (Math.abs(f.x - centerX) > 4) {
                f.facing = f.x < centerX ? 1 : -1;
            } else {
                f.facing = idx % 2 === 0 ? 1 : -1;
            }
            spawnProp('💢', f.x, f.y - 6, '#ff5e6c');
        });
        spawnBrawlCloud(centerX, trigger.y + size * 0.55);
        spawnProp('⚔️', centerX, trigger.y + 4, '#ffd166');
    }

    function tick(now) {
        const dt = Math.min((now - lastTs) / 1000, 0.05);
        lastTs = now;
        requestAnimationFrame(tick);

        if (document.hidden || !isEffectEnabled('cardPet') || !document.body.classList.contains('profile-ready')) {
            if (!isEffectEnabled('cardPet')) pets.forEach(p => p.boombox.classList.remove('show'));
            return;
        }

        const size = getPetSize();
        const surfaces = getSurfaces(size);
        const halfW = size * 0.5;
        const elevatedSurfaces = [surfaces.card, surfaces.discord].filter(Boolean);

        updateBrawlDetection(now, dt, size);

        pets.forEach(pet => {
            if (pet.state === 'waiting' || !isPetEnabled(pet.id)) return;
            pet.animTime += dt;
            pet.squash = Math.max(0, pet.squash - dt * 4.5);
            pet.lungeX = 0;

            if (pet.state === 'descending') {
                pet.swayPhase += dt * 2.6;
                const target = resolveSurfaceById(surfaces, pet.surfaceId);
                pet.surfaceId = target.id;
                pet.x = Math.max(halfW + 6, Math.min(surfaces.vw - halfW - 6, pet.baseX + Math.sin(pet.swayPhase) * 28));
                pet.y += pet.vy * dt;
                pet.dragTilt = Math.cos(pet.swayPhase) * 10;

                const col = Math.floor(pet.animTime * 5) % 4;
                setSpriteCell(pet, ROW.HANG, col);

                if (pet.y >= target.y) {
                    pet.y = target.y;
                    pet.x = Math.max(target.minX, Math.min(target.maxX, pet.x));
                    pet.vy = 0;
                    pet.dragTilt = 0;
                    pet.squash = 0.24;
                    pet.gearEl.classList.remove('active');
                    releaseLandingGear(pet.gearSvg, pet.x, pet.y - 46);
                    spawnProp(pet.gear === 'balloons' ? '🎈' : '✨', pet.x, pet.y - 12, '#ffd166');
                    pet.state = 'wave';
                    pet.stateUntil = now + 1800;
                }
            } else if (pet.state === 'fly') {
                pet.nearTime = 0;
                pet.boombox.classList.remove('show');
                pet.swayPhase += dt * 3.4;

                const dx = pet.flyTargetX - pet.x;
                const dy = pet.flyTargetY - pet.y;
                const dist = Math.hypot(dx, dy);
                const maxSpeed = 148;
                if (dist > 18) {
                    const desiredVx = (dx / dist) * Math.min(maxSpeed, Math.max(58, dist * 1.45));
                    const desiredVy = (dy / dist) * Math.min(maxSpeed, Math.max(46, dist * 1.35));
                    const blend = Math.min(1, dt * 3.2);
                    pet.vx += (desiredVx - pet.vx) * blend;
                    pet.vy += (desiredVy - pet.vy) * blend;
                } else {
                    pickFlightTarget(pet, surfaces, size);
                }

                pet.x += pet.vx * dt;
                pet.y += (pet.vy + Math.sin(pet.swayPhase) * 14) * dt;
                pet.x = Math.max(halfW + 8, Math.min(surfaces.vw - halfW - 8, pet.x));
                pet.y = Math.max(14, Math.min(surfaces.vh - size - 16, pet.y));

                if (Math.abs(pet.vx) > 12) pet.facing = pet.vx > 0 ? 1 : -1;
                pet.dragTilt = Math.max(-16, Math.min(16, pet.vx * 0.09));

                const col = Math.floor(pet.animTime * 10) % 4;
                setSpriteCell(pet, ROW.RUN, col);

                if (now >= pet.stateUntil) {
                    const nextRoll = Math.random();
                    if (nextRoll < 0.38) {
                        pet.state = 'flyBeam';
                        pet.vx = 0;
                        pet.vy = 0;
                        pet.hoverBaseY = pet.y;
                        pet.stateUntil = now + 2400 + Math.random() * 1400;
                    } else if (nextRoll < 0.72) {
                        const available = [surfaces.floor, surfaces.card, surfaces.discord].filter(Boolean);
                        const chosen = available[Math.floor(Math.random() * available.length)] || surfaces.floor;
                        pet.surfaceId = chosen.id;
                        pet.flyTargetX = chosen.minX + Math.random() * Math.max(10, chosen.maxX - chosen.minX);
                        pet.state = 'landing';
                        pet.stateUntil = now + 5000;
                    } else {
                        pickFlightTarget(pet, surfaces, size);
                        pet.stateUntil = now + 3800 + Math.random() * 3600;
                    }
                }
            } else if (pet.state === 'flyBeam') {
                pet.nearTime = 0;
                pet.boombox.classList.remove('show');
                pet.swayPhase += dt * 3.2;
                pet.y = Math.max(14, Math.min(surfaces.vh - size - 24, pet.hoverBaseY + Math.sin(pet.swayPhase) * 6));
                pet.dragTilt = Math.sin(pet.swayPhase * 0.7) * 4;

                const col = Math.floor(pet.animTime * 8) % 4;
                setSpriteCell(pet, ROW.SPECIAL1, col);

                if (now - pet.flySparkAt > 560) {
                    pet.flySparkAt = now;
                    spawnProp(Math.random() < 0.65 ? '✨' : '🛸', pet.x + (Math.random() * 20 - 10), pet.y + size * 0.92, '#ffe066');
                }

                if (now >= pet.stateUntil) {
                    if (Math.random() < 0.4) {
                        const available = [surfaces.floor, surfaces.card, surfaces.discord].filter(Boolean);
                        const chosen = available[Math.floor(Math.random() * available.length)] || surfaces.floor;
                        pet.surfaceId = chosen.id;
                        pet.flyTargetX = chosen.minX + Math.random() * Math.max(10, chosen.maxX - chosen.minX);
                        pet.state = 'landing';
                        pet.stateUntil = now + 5000;
                    } else {
                        startFlying(pet, surfaces, size, now);
                    }
                }
            } else if (pet.state === 'landing') {
                pet.nearTime = 0;
                pet.boombox.classList.remove('show');
                const target = resolveSurfaceById(surfaces, pet.surfaceId);
                pet.surfaceId = target.id;
                const tx = Math.max(target.minX, Math.min(target.maxX, pet.flyTargetX));
                const ty = target.y;
                const dx = tx - pet.x;
                const dy = ty - pet.y;
                const dist = Math.hypot(dx, dy);

                if (dist <= 10 || now >= pet.stateUntil) {
                    pet.x = tx;
                    pet.y = ty;
                    pet.vx = 0;
                    pet.vy = 0;
                    pet.dragTilt = 0;
                    pet.squash = 0.2;
                    pet.state = Math.random() < 0.65 ? 'walk' : 'idle';
                    if (pet.state === 'walk') {
                        pet.facing = Math.random() < 0.5 ? -1 : 1;
                        pet.vx = pet.facing * (48 + Math.random() * 24);
                    }
                    pet.stateUntil = now + 2400 + Math.random() * 2400;
                } else {
                    const speed = Math.min(135, Math.max(62, dist * 1.8));
                    pet.vx = (dx / dist) * speed;
                    pet.vy = (dy / dist) * speed;
                    pet.x += pet.vx * dt;
                    pet.y += pet.vy * dt;
                    if (Math.abs(pet.vx) > 8) pet.facing = pet.vx > 0 ? 1 : -1;
                    pet.dragTilt = Math.max(-12, Math.min(12, pet.vx * 0.07));
                    const col = Math.floor(pet.animTime * 6) % 4;
                    setSpriteCell(pet, dist < 44 ? ROW.IDLE : ROW.RUN, col);
                }
            } else if (pet.state === 'grabbed') {
                pet.nearTime = 0;
                const col = Math.floor(pet.animTime * 7) % 4;
                setSpriteCell(pet, ROW.HANG, col);
                pet.boombox.classList.remove('show');
            } else if (pet.state === 'thrown') {
                pet.nearTime = 0;
                const prevY = pet.y;
                pet.vy += 1350 * dt;
                pet.x += pet.vx * dt;
                pet.y += pet.vy * dt;
                pet.vx *= Math.pow(0.992, dt * 60);

                // Left & Right solid walls with elastic bounce
                if (pet.x < halfW + 4) {
                    pet.x = halfW + 4;
                    if (Math.abs(pet.vx) > 300) spawnProp('💥', halfW + 10, pet.y + size * 0.45, '#ffd166');
                    pet.vx = Math.abs(pet.vx) * 0.72;
                    pet.facing = 1;
                    pet.squash = 0.22;
                } else if (pet.x > surfaces.vw - halfW - 4) {
                    pet.x = surfaces.vw - halfW - 4;
                    if (Math.abs(pet.vx) > 300) spawnProp('💥', surfaces.vw - halfW - 10, pet.y + size * 0.45, '#ffd166');
                    pet.vx = -Math.abs(pet.vx) * 0.72;
                    pet.facing = -1;
                    pet.squash = 0.22;
                }

                // Top ceiling wall with elastic bounce
                if (pet.y < 4) {
                    pet.y = 4;
                    if (Math.abs(pet.vy) > 260) spawnProp('💥', pet.x, 16, '#ffd166');
                    pet.vy = Math.abs(pet.vy) * 0.68;
                    pet.squash = 0.2;
                }

                // Check landing on elevated surfaces (#profile-card top AND #discord-strip top!)
                let landedElevated = false;
                if (pet.vy > 0) {
                    for (const surf of elevatedSurfaces) {
                        if (
                            pet.x >= surf.minX - 10 &&
                            pet.x <= surf.maxX + 10 &&
                            prevY <= surf.y + 18 &&
                            pet.y >= surf.y
                        ) {
                            pet.y = surf.y;
                            pet.x = Math.max(surf.minX, Math.min(surf.maxX, pet.x));
                            if (pet.vy > 220) {
                                if (pet.vy > 520) spawnProp('💥', pet.x, pet.y + size - 10, '#ffd166');
                                pet.vy = -pet.vy * 0.44;
                                pet.vx *= 0.72;
                                pet.squash = 0.28;
                            } else {
                                pet.surfaceId = surf.id;
                                pet.vy = 0;
                                pet.vx = 0;
                                pet.squash = 0.18;
                                pet.state = 'idle';
                                pet.stateUntil = now + 900;
                            }
                            landedElevated = true;
                            break;
                        }
                    }
                }

                // Bottom floor wall (desktop & mobile)
                if (!landedElevated && pet.y >= surfaces.floor.y) {
                    pet.y = surfaces.floor.y;
                    if (pet.vy > 180) {
                        if (pet.vy > 480) spawnProp('💥', pet.x, pet.y + size - 8, '#ffd166');
                        pet.vy = -pet.vy * 0.5;
                        pet.vx *= 0.74;
                        pet.squash = 0.28;
                    } else {
                        pet.surfaceId = 'floor';
                        pet.vy = 0;
                        pet.vx *= 0.7;
                        if (Math.abs(pet.vx) < 28) {
                            pet.vx = 0;
                            pet.state = 'idle';
                            pet.stateUntil = now + 950;
                        }
                    }
                }

                const col = Math.floor(pet.animTime * 8) % 4;
                setSpriteCell(pet, ROW.HANG, col);
                pet.dragTilt = Math.max(-22, Math.min(22, pet.vx * 0.035));
                pet.boombox.classList.remove('show');
            } else if (pet.state === 'fight') {
                const surface = resolveSurfaceById(surfaces, pet.surfaceId);
                pet.surfaceId = surface.id;
                pet.y = surface.y;
                pet.dragTilt = 0;
                pet.boombox.classList.remove('show');

                // Alternate Special 1 & Special 2 combat moves while lunging toward clash midpoint!
                const phase = Math.floor(pet.animTime * 2.2) % 2;
                const fightRow = phase === 0 ? ROW.SPECIAL1 : ROW.SPECIAL2;
                const col = Math.floor(pet.animTime * 11) % 4;
                setSpriteCell(pet, fightRow, col);
                pet.lungeX = Math.sin(pet.animTime * 18) * 9 * pet.facing;

                if (now - pet.fightLastSparkAt > 360) {
                    pet.fightLastSparkAt = now;
                    const clashX = (pet.x + pet.fightCenterX) * 0.5 + (Math.random() * 18 - 9);
                    const clashY = pet.y + size * 0.45 + (Math.random() * 14 - 7);
                    const sparks = ['💥', '✦', '⚡', pet.fightEmoji || '💢'];
                    spawnProp(sparks[Math.floor(Math.random() * sparks.length)], clashX, clashY, '#ffd166');
                    if (Math.random() < 0.55) spawnBrawlCloud(pet.fightCenterX, pet.y + size * 0.52);
                }

                if (now >= pet.fightUntil) {
                    // Finish fight with a comic knockback hop separating the fighters!
                    const awayDir = pet.x < pet.fightCenterX ? -1 : (pet.x > pet.fightCenterX ? 1 : (Math.random() < 0.5 ? -1 : 1));
                    pet.fightCooldownUntil = now + 9000;
                    pet.nearTime = 0;
                    pet.vx = awayDir * (145 + Math.random() * 80);
                    pet.vy = -(195 + Math.random() * 65);
                    pet.facing = awayDir;
                    pet.state = 'thrown';
                    spawnProp('💨', pet.x, pet.y + size * 0.65, '#e8f5ff');
                }
            } else {
                // Grounded on 'card', 'discord', or 'floor'
                const surface = resolveSurfaceById(surfaces, pet.surfaceId);
                pet.surfaceId = surface.id;
                pet.y = surface.y;
                pet.dragTilt = 0;

                if (pet.state === 'walk' || pet.state === 'run') {
                    pet.x += pet.vx * dt;
                    if (pet.x <= surface.minX) {
                        pet.x = surface.minX;
                        pet.facing = 1;
                        pet.vx = Math.abs(pet.vx);
                    } else if (pet.x >= surface.maxX) {
                        pet.x = surface.maxX;
                        pet.facing = -1;
                        pet.vx = -Math.abs(pet.vx);
                    }
                } else {
                    pet.x = Math.max(surface.minX, Math.min(surface.maxX, pet.x));
                }

                if (now >= pet.stateUntil) {
                    pickNextState(pet, now, surface, surfaces, size);
                }

                const rowMap = {
                    idle: ROW.IDLE,
                    walk: ROW.WALK,
                    run: ROW.RUN,
                    sleep: ROW.SLEEP,
                    wave: ROW.WAVE,
                    special1: ROW.SPECIAL1,
                    special2: ROW.SPECIAL2
                };
                const fpsMap = { idle: 3.5, walk: 7, run: 11, sleep: 2.5, wave: 6.5, special1: 7.5, special2: 8 };
                const row = rowMap[pet.state] ?? ROW.IDLE;
                const fps = fpsMap[pet.state] || 5;
                const col = Math.floor(pet.animTime * fps) % 4;
                setSpriteCell(pet, row, col);

                const musicVibing = isMusicPlaying() && (
                    (pet.id === 'mordekaiser' && pet.state === 'special1') ||
                    ((pet.id === 'snowman' || pet.id === 'ufo') && pet.state === 'special2') ||
                    ((pet.id === 'yasuo' || pet.id === 'itadori' || pet.id === 'gojo') && pet.state === 'wave')
                );
                if (musicVibing) {
                    pet.boombox.style.left = pet.facing > 0 ? '-24px' : 'auto';
                    pet.boombox.style.right = pet.facing > 0 ? 'auto' : '-24px';
                    pet.boombox.classList.add('show');
                    if (now - pet.lastNoteAt > 680) {
                        pet.lastNoteAt = now;
                        const bx = pet.x + (pet.facing > 0 ? -size * 0.42 : size * 0.42);
                        spawnMusicNote(bx, pet.y + size * 0.35);
                    }
                } else {
                    pet.boombox.classList.remove('show');
                }
            }

            const sx = pet.facing * (1 + pet.squash * 0.45);
            const sy = 1 - pet.squash * 0.35;
            pet.wrap.style.transform = `translate3d(${Math.round(pet.x + pet.lungeX - halfW)}px, ${Math.round(pet.y)}px, 0)`;
            pet.sprite.style.transform = `scale(${sx.toFixed(3)}, ${sy.toFixed(3)}) rotate(${pet.dragTilt.toFixed(1)}deg)`;
        });
    }

    requestAnimationFrame(tick);
})();

playBtn.addEventListener('click', (e) => { e.stopPropagation(); if (!currentAudio || currentAudio.paused) safePlay(); else { userPausedAudio = true; currentAudio.pause(); setPlaying(false); } });
nextBtn.addEventListener('click', (e) => { e.stopPropagation(); index = (index + 1) % songs.length; load(index); safePlay(); });
prevBtn.addEventListener('click', (e) => { e.stopPropagation(); index = (index - 1 + songs.length) % songs.length; load(index); safePlay(); });
loopBtn.addEventListener('click', (e) => { e.stopPropagation(); isLooping = !isLooping; audioPool.filter(Boolean).forEach(a => a.loop = isLooping); if (currentAudio) currentAudio.loop = isLooping; loopBtn.classList.toggle('active-loop'); });
diskImg.addEventListener('click', (e) => { e.stopPropagation(); togglePlaylist(); });
playlistClose.addEventListener('click', (e) => { e.stopPropagation(); togglePlaylist(false); });
playlistList.addEventListener('click', (e) => { e.stopPropagation(); const item = e.target.closest('.playlist-item'); if (!item) return; index = Number(item.dataset.index); load(index); safePlay(); togglePlaylist(false); });
document.addEventListener('click', (e) => { if (!playlistPopover || !playlistPopover.classList.contains('open')) return; if (e.target === playlistPopover || !e.target.closest('.playlist-box')) { togglePlaylist(false); } });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') togglePlaylist(false); });

function fmtTime(s) { if (isNaN(s)) return '0:00'; return Math.floor(s/60) + ':' + String(Math.floor(s%60)).padStart(2,'0'); }

let lastProgress = -1;
const timeCurEl = document.getElementById('time-cur');
const timeDurEl = document.getElementById('time-dur');
function syncProgressUi() {
    if (!currentAudio || !currentAudio.duration || !Number.isFinite(currentAudio.duration)) return;
    const pct = Math.round((currentAudio.currentTime / currentAudio.duration) * 1000) / 10;
    if (pct !== lastProgress) {
        lastProgress = pct;
        progFill.style.width = pct + '%';
        if (timeCurEl) timeCurEl.textContent = fmtTime(currentAudio.currentTime);
        if (timeDurEl) timeDurEl.textContent = fmtTime(currentAudio.duration);
    }
}

const progBar = document.getElementById('prog-bar');
progBar.addEventListener('click', (e) => {
    e.stopPropagation();
    const rect = progBar.getBoundingClientRect();
    if (currentAudio && currentAudio.duration) {
        currentAudio.currentTime = ((e.clientX - rect.left) / rect.width) * currentAudio.duration;
        syncProgressUi();
    }
});

// ============================================================
// TOUCH INTERACTIONS FOR MOBILE
// ============================================================
(function initTouchInteractions() {
    const isTouchDevice = ('ontouchstart' in window) || (navigator.maxTouchPoints > 0);
    if (!isTouchDevice) return;
    let bgRevealTimeout = null; let btnTouchTimeout = null;
    document.addEventListener('touchstart', () => { document.body.classList.add('bg-revealed'); clearTimeout(bgRevealTimeout); }, { passive: true });
    document.addEventListener('touchend', () => { bgRevealTimeout = setTimeout(() => { document.body.classList.remove('bg-revealed'); }, 3500); }, { passive: true });
    document.addEventListener('touchmove', () => { clearTimeout(bgRevealTimeout); document.body.classList.add('bg-revealed'); }, { passive: true });
    const enterBtn = document.querySelector('.enter-btn-new');
    if (enterBtn) { enterBtn.addEventListener('touchstart', () => { document.body.classList.add('btn-touched'); clearTimeout(btnTouchTimeout); }, { passive: true }); enterBtn.addEventListener('touchend', () => { btnTouchTimeout = setTimeout(() => { document.body.classList.remove('btn-touched'); }, 1200); }, { passive: true }); }
    const avatarWrapper = document.querySelector('.avatar-wrapper');
    if (avatarWrapper) { avatarWrapper.addEventListener('touchstart', () => { const bubble = avatarWrapper.querySelector('.avatar-hover-bubble'); if (bubble) { bubble.style.opacity = '1'; bubble.style.visibility = 'visible'; bubble.style.transform = 'translateX(-50%) translateY(0)'; setTimeout(() => { bubble.style.opacity = ''; bubble.style.visibility = ''; bubble.style.transform = ''; }, 1800); } }, { passive: true }); }
    document.querySelectorAll('.socials.example-2 .icon-content').forEach(item => { item.addEventListener('touchstart', () => { const tooltip = item.querySelector('.tooltip'); if (!tooltip) return; document.querySelectorAll('.socials.example-2 .tooltip').forEach(t => { t.style.opacity = ''; t.style.visibility = ''; t.style.bottom = ''; t.style.transform = ''; }); tooltip.style.opacity = '1'; tooltip.style.visibility = 'visible'; tooltip.style.bottom = '-40px'; tooltip.style.transform = 'translateX(-50%) translateY(0)'; setTimeout(() => { tooltip.style.opacity = ''; tooltip.style.visibility = ''; tooltip.style.bottom = ''; tooltip.style.transform = ''; }, 1500); }, { passive: true }); });
})();

const lc = document.getElementById('lightning-canvas'); const lctx = lc.getContext('2d');
function resizeLightning() { lc.width = window.innerWidth; lc.height = window.innerHeight; }
resizeLightning(); window.addEventListener('resize', resizeLightning);

function generateBoltPoints(x1, y1, x2, y2, spread, depth, points) {
    if (depth <= 0 || spread < 1.5) { points.push([x1, y1, x2, y2, 1]); return; }
    const mx = (x1 + x2) / 2 + (Math.random() - 0.5) * spread; const my = (y1 + y2) / 2 + (Math.random() - 0.5) * spread * 0.3;
    generateBoltPoints(x1, y1, mx, my, spread * 0.55, depth - 1, points); generateBoltPoints(mx, my, x2, y2, spread * 0.55, depth - 1, points);
    if (Math.random() < 0.3) { const bx = mx + (Math.random() - 0.5) * spread * 1.5; const by = my + Math.random() * spread * 1.2; generateBoltPoints(mx, my, bx, by, spread * 0.3, depth - 2, points); }
}

function drawBoltFromPoints(points, alpha = 1) { lctx.beginPath(); for (const seg of points) { lctx.moveTo(seg[0], seg[1]); lctx.lineTo(seg[2], seg[3]); } lctx.stroke(); }

function flashLightning() {
    if (!isEffectEnabled('lightning')) { lc.width = lc.width; return; }
    lc.width = lc.width; 
    const startX = Math.random() * window.innerWidth * 0.8 + window.innerWidth * 0.1; const startY = 0; const endX = startX + (Math.random() - 0.5) * 500; const endY = Math.random() * window.innerHeight * 0.75 + window.innerHeight * 0.15;
    const points = []; generateBoltPoints(startX, startY, endX, endY, 220, 6, points);
    lctx.save(); lctx.strokeStyle = 'rgba(120,180,255,0.08)'; lctx.lineWidth = 28; lctx.shadowColor = 'rgba(120,180,255,0.6)'; lctx.shadowBlur = 40; lctx.globalAlpha = 0.8; drawBoltFromPoints(points);
    lctx.strokeStyle = 'rgba(160,210,255,0.25)'; lctx.lineWidth = 10; lctx.shadowColor = 'rgba(160,210,255,0.8)'; lctx.shadowBlur = 25; lctx.globalAlpha = 0.9; drawBoltFromPoints(points);
    lctx.strokeStyle = 'rgba(240,248,255,1)'; lctx.lineWidth = 2.5; lctx.shadowColor = 'rgba(255,255,255,1)'; lctx.shadowBlur = 15; lctx.globalAlpha = 1; drawBoltFromPoints(points); lctx.restore();
    const bgLayer = document.getElementById('bg-layer'); bgLayer.style.transition = 'none'; bgLayer.style.filter = 'brightness(1.8) blur(0px)'; setTimeout(() => { bgLayer.style.filter = ''; bgLayer.style.transition = 'filter 0.4s ease-out, transform 0.8s ease-out'; }, 60);
    setTimeout(() => { let op = 1; const fade = setInterval(() => { op -= 0.15; if (op <= 0) { clearInterval(fade); lc.width = lc.width; return; } lc.width = lc.width; lctx.save(); lctx.globalAlpha = op * 0.6; lctx.strokeStyle = 'rgba(240,248,255,0.6)'; lctx.lineWidth = 1.5; lctx.shadowColor = 'rgba(180,220,255,0.8)'; lctx.shadowBlur = 15; drawBoltFromPoints(points); lctx.restore(); }, 30); }, Math.random() * 60 + 50);
}

function triggerLightning() {
    if (!isEffectEnabled('lightning')) { setTimeout(triggerLightning, 6000); return; }
    const flashCount = Math.floor(Math.random() * 2) + 1; let delay = 0; for (let f = 0; f < flashCount; f++) { setTimeout(flashLightning, delay); delay += Math.random() * 150 + 80; } setTimeout(triggerLightning, Math.random() * 11000 + 1000);
}
setTimeout(triggerLightning, Math.random() * 3000 + 2000);
    
document.querySelectorAll('.glow-letter').forEach(letter => { letter.addEventListener('pointerdown', () => { document.querySelectorAll('.glow-letter').forEach(l => { l.classList.remove('touch-active'); }); letter.classList.add('touch-active'); setTimeout(() => { letter.classList.remove('touch-active'); }, 520); }); });

exposePublicHandlers();
