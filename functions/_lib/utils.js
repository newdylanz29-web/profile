const encoder = new TextEncoder();
const decoder = new TextDecoder();

const SECRET_HASHES = {
    q1: ["5569fee58852767e54549a63c670a7b9239373162057ab9cfa115cbd7c8e0312"],
    q2: [
        "cfccfcdeb2a5022c816b8c3e50353698c6994a2a7bea4b8ea6aef2fe56880f22",
        "4f9db7f8e5068a3ed09c4bdf2ddd980a290126b497155aba1b4a385622d13144"
    ],
    q3: [
        "edb945ceb76842650f31c6a9aca3738c8b279d26215c172000dbb359d1122565",
        "9fe5e0a43712f05785002103cfac2add80771a19d76f2c562633f65375ea5581",
        "2a043f367b9f0b049e6058c73f48e6ddcb18817643ee2670e9723b549cf92522",
        "bf81d5020b8144437d0264d3d4d6299efcdd0eceae863dd38d7bb3aaaf65b910",
        "51945df720a5a6e216939c07a49713aa1745b28c88a901548d3c499fc34a7057",
        "13bbbbfaaf34c58eb5865c9dd5a14f2a5f90574f2d71836d80e665fc2a534182",
        "99dd7c430a2df2a02d96a037c69e993b9ade9986bbcfb365db5f3e4b48f55a02",
        "1adb9cc750c4b720ab417abb40cb764bb123db073305311e646821a9883871fd",
        "df224bb7fbd8007a594eff43282bd9f20bc81e068ca0f51dc3b5bda7c6b6bfd0",
        "b2b8ae9ffb956e2b14cce0c2e19700ac2d9b6734f2901c3cc4d53bc0e53b7f6c"
    ],
    q4: [
        [
            "6ca5cab77e702c787b4c14b3d3bf26bad43da606be6eed04ab0b9720120ae081",
            "834c3f2a14761344390c63cd617290a7e788def05f64f34e61670eba5d2a8c81",
            "8517b64a7dfada982abdf62810e1c248d645151dc3d2352075c5cad87b3a2221"
        ],
        [
            "09fc4d396def2851157d5a4dc35f7e86f56c079a7a95c3365f14d368f4c23454",
            "d6a72360eeb5ee83ad84df5da11791b59f9b26a295165a7a44719a6e3fcbd4fe"
        ],
        [
            "59a4432dd23c905b15cdbec9f74a19330b9120e7672add44930595e6fa106243",
            "8db8074f03421353e962756839c036480f498141e07c7af8cfeb6b36cc59e562",
            "0209442e115ad7bc79fd281d91423a86b619e3c711fe574b7cc198d2e3c461c4"
        ],
        [
            "5694d08a2e53ffcae0c3103e5ad6f6076abd960eb1f8a56577040bc1028f702b",
            "4f1d5073699e13bec20d5ad5e61ddfd4d06fd8e35fc5e4d5260eb72a968aa009",
            "ef260e9aa3c673af240d17a2660480361a8e081d1ffeca2a5ed0e3219fc18567",
            "9623c1ece5cf9eac8c087030d2c4be5747556cf40920ebfeba1fcc0cc976f123"
        ],
        [
            "3524a999125607cc498c6d0300828b0fe9ee90ca7bda75eb3eabd9133fa9a994",
            "ff460cf152ea8401e167a3305e73d0665154452c988abaf46fece3035bf55b09",
            "cde48537ca2c28084ff560826d0e6388b7c57a51497a6cb56f397289e52ff41b"
        ]
    ],
    q5: [
        "545cb767e4317077b4ce62f1139040d503e61929047a05159642ee09cc76bb7f",
        "4b2f2ae302905c6447f8b59844490cb8e072e8f90aba9bbf7785cea9ca2a4207",
        "57cd5be2dda0570e03573bd0bc3f22b2ceb0d9e3100c935bcfa4d3b53d5e45ba"
    ]
};

function toBase64Url(bytes) {
    let binary = "";
    for (const byte of bytes) binary += String.fromCharCode(byte);
    return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

function fromBase64Url(value) {
    const normalized = value.replace(/-/g, "+").replace(/_/g, "/");
    const padded = normalized + "===".slice((normalized.length + 3) % 4);
    const binary = atob(padded);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
    return bytes;
}

export function jsonResponse(payload, init = {}) {
    const headers = new Headers(init.headers || {});
    headers.set("content-type", "application/json; charset=utf-8");
    headers.set("cache-control", "no-store, no-cache, must-revalidate, max-age=0");
    headers.set("x-content-type-options", "nosniff");
    return new Response(JSON.stringify(payload), { ...init, headers });
}

export function methodNotAllowed(allowed = "POST") {
    return jsonResponse(
        { error: "method_not_allowed" },
        { status: 405, headers: { Allow: allowed } }
    );
}

export function getClientIp(request) {
    const candidates = [
        request.headers.get("CF-Connecting-IP"),
        request.headers.get("X-Forwarded-For"),
        request.headers.get("X-Real-IP")
    ];
    for (const candidate of candidates) {
        if (!candidate) continue;
        const ip = candidate.split(",")[0].trim();
        if (ip) return ip;
    }
    return "unknown";
}

export function normalizeClientIp(ip) {
    const raw = String(ip || "").trim().toLowerCase();
    if (!raw || raw === "unknown") return "unknown";
    if (!raw.includes(":")) return raw;
    // Normalize IPv6 to /64 network prefix so temporary privacy address rotation on the same device/router still matches.
    const clean = raw.split("%")[0];
    const [left = "", right = ""] = clean.split("::");
    const leftParts = left ? left.split(":").filter(Boolean) : [];
    const rightParts = right ? right.split(":").filter(Boolean) : [];
    const missing = Math.max(0, 8 - leftParts.length - rightParts.length);
    const full = clean.includes("::")
        ? [...leftParts, ...Array(missing).fill("0"), ...rightParts]
        : leftParts;
    if (full.length < 4) return clean;
    return full.slice(0, 4).map(part => part.padStart(4, "0")).join(":") + "::/64";
}

export const VISITOR_COOKIE_NAME = "holyfox_vid";
const VISITOR_ID_PATTERN = /^[a-zA-Z0-9_-]{16,64}$/;

export function resolveVisitorIdentity(request) {
    const cookies = parseCookies(request);
    const cookieId = String(cookies[VISITOR_COOKIE_NAME] || "").trim();
    const headerId = String(request.headers.get("X-Visitor-Id") || "").trim();
    const existingId = VISITOR_ID_PATTERN.test(cookieId)
        ? cookieId
        : (VISITOR_ID_PATTERN.test(headerId) ? headerId : "");
    const visitorId = existingId || crypto.randomUUID().replace(/-/g, "");
    const isHttps = String(request.url || "").startsWith("https://");
    const cookieHeader = `${VISITOR_COOKIE_NAME}=${encodeURIComponent(visitorId)}; Max-Age=31536000; Path=/; HttpOnly; SameSite=Lax${isHttps ? "; Secure" : ""}`;
    return { visitorId, cookieHeader };
}

export async function sha256Hex(value) {
    const buffer = await crypto.subtle.digest("SHA-256", encoder.encode(value));
    return Array.from(new Uint8Array(buffer), byte => byte.toString(16).padStart(2, "0")).join("");
}

function answerAt(answers, questionIndex, valueIndex = 0) {
    const row = answers?.[questionIndex];
    if (!Array.isArray(row)) return "";
    return String(row[valueIndex] ?? "");
}

function normalizeSecretText(value) {
    return String(value || "")
        .trim()
        .toLowerCase()
        .replaceAll("đ", "d")
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[^a-z0-9\s/]/g, " ")
        .replace(/\s+/g, " ")
        .trim();
}

function normalizeSecretDate(value) {
    let raw = String(value || "").trim().replace(/[.\-\s]/g, "/");
    if (/^\d{8}$/.test(raw)) {
        raw = `${raw.slice(0, 2)}/${raw.slice(2, 4)}/${raw.slice(4)}`;
    }
    const parts = raw.split("/").filter(Boolean);
    if (parts.length !== 3) return raw;
    const day = String(Number(parts[0]) || 0).padStart(2, "0");
    const month = String(Number(parts[1]) || 0).padStart(2, "0");
    return `${day}/${month}/${parts[2]}`;
}

function makeSecretCandidates(value) {
    const text = normalizeSecretText(value);
    const words = text.split(" ").filter(Boolean);
    const candidates = new Set([text, text.replace(/\s+/g, "")]);

    for (const word of words) candidates.add(word);
    for (let i = 0; i < words.length - 1; i++) {
        candidates.add(`${words[i]} ${words[i + 1]}`);
        candidates.add(`${words[i]}${words[i + 1]}`);
    }

    return Array.from(candidates).filter(Boolean);
}

async function hashInSet(value, hashSet) {
    return hashSet.includes(await sha256Hex(value));
}

async function anyCandidateInSet(candidates, hashSet) {
    for (const candidate of candidates) {
        if (await hashInSet(candidate, hashSet)) return true;
    }
    return false;
}

export async function verifySecretAnswers(answers) {
    const safeAnswers = Array.isArray(answers) ? answers : [];

    let valid = true;
    valid = valid && await hashInSet(normalizeSecretDate(answerAt(safeAnswers, 0)), SECRET_HASHES.q1);
    valid = valid && await hashInSet(normalizeSecretText(answerAt(safeAnswers, 1)), SECRET_HASHES.q2);
    valid = valid && await anyCandidateInSet(makeSecretCandidates(answerAt(safeAnswers, 2)), SECRET_HASHES.q3);

    const hobbyCandidates = makeSecretCandidates(`${answerAt(safeAnswers, 3, 0)} ${answerAt(safeAnswers, 3, 1)}`);
    let matchedHobbies = 0;
    for (const group of SECRET_HASHES.q4) {
        if (await anyCandidateInSet(hobbyCandidates, group)) matchedHobbies++;
    }
    valid = valid && matchedHobbies >= 2;
    valid = valid && await hashInSet(normalizeSecretText(answerAt(safeAnswers, 4)), SECRET_HASHES.q5);

    return valid;
}

export function parseCookies(request) {
    const raw = request.headers.get("Cookie") || "";
    return raw.split(";").reduce((cookies, pair) => {
        const [key, ...rest] = pair.split("=");
        if (!key) return cookies;
        cookies[key.trim()] = decodeURIComponent(rest.join("=").trim());
        return cookies;
    }, {});
}

async function importHmacKey(secret) {
    return crypto.subtle.importKey(
        "raw",
        encoder.encode(secret),
        { name: "HMAC", hash: "SHA-256" },
        false,
        ["sign", "verify"]
    );
}

export async function signSession(payload, secret) {
    const body = toBase64Url(encoder.encode(JSON.stringify(payload)));
    const key = await importHmacKey(secret);
    const signatureBuffer = await crypto.subtle.sign("HMAC", key, encoder.encode(body));
    const signature = toBase64Url(new Uint8Array(signatureBuffer));
    return `${body}.${signature}`;
}

export async function verifySession(token, secret) {
    if (!token || !secret) return null;
    const [body, signature] = token.split(".");
    if (!body || !signature) return null;

    const key = await importHmacKey(secret);
    const valid = await crypto.subtle.verify("HMAC", key, fromBase64Url(signature), encoder.encode(body));
    if (!valid) return null;

    try {
        const payload = JSON.parse(decoder.decode(fromBase64Url(body)));
        if (!payload || typeof payload !== "object") return null;
        if (typeof payload.exp !== "number" || payload.exp < Date.now()) return null;
        return payload;
    } catch {
        return null;
    }
}

export function buildSessionCookie(name, value, maxAgeSeconds) {
    return `${name}=${encodeURIComponent(value)}; Max-Age=${maxAgeSeconds}; Path=/; HttpOnly; Secure; SameSite=Lax`;
}

export function clearSessionCookie(name) {
    return `${name}=; Max-Age=0; Path=/; HttpOnly; Secure; SameSite=Lax`;
}
