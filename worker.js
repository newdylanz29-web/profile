import * as secretLink from "./functions/api/secret-link.js";
import * as secretUnlock from "./functions/api/secret-unlock.js";
import * as viewCounter from "./functions/api/view.js";

const apiRoutes = new Map([
    ["/api/view", viewCounter.onRequest],
    ["/api/secret-unlock", secretUnlock.onRequest],
    ["/api/secret-link", secretLink.onRequest]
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
