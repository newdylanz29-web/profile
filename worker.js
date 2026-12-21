import * as secretLink from "./functions/api/secret-link.js";
import * as secretUnlock from "./functions/api/secret-unlock.js";
import * as viewCounter from "./functions/api/view.js";
import * as likeCounter from "./functions/api/like.js";
import * as discordLogin from "./functions/api/discord-login.js";
import * as discordCallback from "./functions/api/discord-callback.js";
import * as discordProfile from "./functions/api/discord-profile.js";

const apiRoutes = new Map([
    ["/api/view", viewCounter.onRequest],
    ["/api/like", likeCounter.onRequest],
    ["/api/secret-unlock", secretUnlock.onRequest],
    ["/api/secret-link", secretLink.onRequest],
    ["/api/discord/login", discordLogin.onRequest],
    ["/api/discord/callback", discordCallback.onRequest],
    ["/api/discord/profile", discordProfile.onRequest]
]);

function createFunctionContext(request, env, ctx) {
    return {
        request,
        env,
        params: {},
        data: {},
        waitUntil: ctx.waitUntil.bind(ctx),
        passThroughOnException() {},
        next() {
            return env.ASSETS.fetch(request);
        }
    };
}

export default {
    async fetch(request, env, ctx) {
        const url = new URL(request.url);
        const pathname = url.pathname.replace(/\/$/, "") || "/";
        const handler = apiRoutes.get(pathname);

        if (handler) {
            return handler(createFunctionContext(request, env, ctx));
        }

        const response = await env.ASSETS.fetch(request);

        // Support proper HTTP Range (206 Partial Content) for audio streaming & seeking
        if (
            pathname.startsWith("/music/") &&
            response.status === 200 &&
            (request.method === "GET" || request.method === "HEAD")
        ) {
            const totalSize = Number(response.headers.get("content-length") || 0);
            const rangeHeader = request.headers.get("range");
            const headers = new Headers(response.headers);
            headers.set("Accept-Ranges", "bytes");

            if (rangeHeader && totalSize > 0) {
                const match = /^bytes=(\d*)-(\d*)$/i.exec(rangeHeader.trim());
                if (match) {
                    let start = match[1] ? Number(match[1]) : 0;
                    let end = match[2] ? Number(match[2]) : totalSize - 1;
                    if (!match[1] && match[2]) {
                        start = Math.max(0, totalSize - Number(match[2]));
                        end = totalSize - 1;
                    }
                    if (Number.isFinite(start) && Number.isFinite(end) && start >= 0 && start < totalSize) {
                        end = Math.min(end, totalSize - 1);
                        if (end >= start) {
                            const chunkSize = end - start + 1;
                            headers.set("Content-Range", `bytes ${start}-${end}/${totalSize}`);
                            headers.set("Content-Length", String(chunkSize));

                            if (request.method === "HEAD") {
                                return new Response(null, { status: 206, headers });
                            }
                            if (start === 0 && end === totalSize - 1) {
                                return new Response(response.body, { status: 206, headers });
                            }
                            const buf = await response.arrayBuffer();
                            return new Response(buf.slice(start, end + 1), { status: 206, headers });
                        }
                    }
                }
            }

            return new Response(request.method === "HEAD" ? null : response.body, {
                status: response.status,
                statusText: response.statusText,
                headers
            });
        }

        return response;
    }
};
