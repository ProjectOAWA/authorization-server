// Public functions
export * from "./linkState";
export * from "./session";
export * from "./validate";

// More readable format
import * as link from "./linkState";
import * as session from "./session";
import * as validate from "./validate";

// OAuth 2.1 authorization endpoint
export const auth_endpoint = process.env.OAUTH_AUTHORIZATION_ENDPOINT || "/authorize";
export const token_endpoint = process.env.OAUTH_TOKEN_ENDPOINT || "/token";

export const OAuth = {
    ...validate,
    session: {
        start: session.startSession,
        get: session.getSession,
        link: link.linkState,
    },
    require: link.linkState,
    endpoints: {
        auth: auth_endpoint,
        token: token_endpoint,
    }
};
export default OAuth;