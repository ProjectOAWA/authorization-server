import { Express, NextFunction, Request, Response } from "express";
import OAuth, { getSession, ValidatedRequest } from "@oauth";
import WebAuthn from "@webauthn";
// TODO: Improve interface
import { start } from "@users/register/start";
import { renderLoginPage } from "@render/handler";

export function register(app: Express) {
    app.get("/test", (_req: Request, res: Response) => {
        console.log("Test route was accessed")
        res.send("Hello World")
    })

    // OAuth 2.1
    // Validate and start a session; the login page itself is served as a
    // static file. With no query params at all this starts no session.
    app.get(OAuth.endpoints.auth, [
        OAuth.validateOptional,
        OAuth.session.start,
        renderLoginPage
    ]);

    // WebAuthn
    app.post("/webauthn/register/options", [OAuth.session.link, WebAuthn.register.getOptions])
    app.post("/webauthn/login/options", [OAuth.session.link, WebAuthn.login.getOptions])

    // First-party user login & registration
    app.get("/login", [linkStateOptional, renderLoginPage]);
    // app.post("/user/login", []); // -> Check if user exists

    // TODO: Use sessions to prevent leaking information about ongoing registrations
    app.post("/user/register/start", [start])
}

// TODO: move
/** Attach the session if the cookie names a live one; never fails the request. */
export function linkStateOptional(req: Request, _res: Response, next: NextFunction) {
    const session = getSession(req.cookies.oauth_request_id);
    if (session) (req as ValidatedRequest).oauth = session;
    return next();
}