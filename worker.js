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

        return env.ASSETS.fetch(request);
    }
};
