import { ValidatedRequest } from "@oauth";
import { makeLoginOptions } from "@webauthn/login/options";
import { Request, Response } from "express";
import { render } from "./template";

export async function renderLoginPage(req: Request, res: Response) {
    const oauth = (req as ValidatedRequest).oauth;

    res.type("html")
       // Single-use WebAuthn challenge: never store it, in the browser or in
       // any intermediary.
       .set("Cache-Control", "no-store")
       .send(render({
           webauthn: await makeLoginOptions(),
           // Present only for a validated authorization request. Only the host
           // of redirect_uri is inlined — the page needs it to say who's
           // asking, and reflecting the full URI back into markup is a
           // liability with no upside.
           client: oauth && {
               id: oauth.client_id,
               scope: oauth.scope ?? null,
               redirect: oauth.redirect_uri.host,
           },
       }));
}