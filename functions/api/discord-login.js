import { methodNotAllowed } from "../_lib/utils.js";
import {
    createRandomToken,
    requireDiscordOAuthConfig,
    stateCookie
} from "../_lib/discord.js";

export async function onRequestGet(context) {
    const { request, env } = context;
    const { config, response } = requireDiscordOAuthConfig(env, request);
    if (response) return response;

    const state = createRandomToken();
    const params = new URLSearchParams({
        response_type: "code",
        client_id: config.clientId,
        redirect_uri: config.redirectUri,
        scope: "identify guilds",
        state,
        prompt: "consent"
    });

    return new Response(null, {
        status: 302,
        headers: {
            Location: `https://discord.com/oauth2/authorize?${params.toString()}`,
            "set-cookie": stateCookie(state)
        }
    });
}

export function onRequest(context) {
    if (context.request.method !== "GET") return methodNotAllowed("GET");
    return onRequestGet(context);
}
