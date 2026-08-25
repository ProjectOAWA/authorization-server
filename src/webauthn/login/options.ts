// /webauthn/login/get-options
import { generateAuthenticationOptions } from '@simplewebauthn/server';
// Not the DOM global of the same name: that one widens `type` to string, which
// then fails to satisfy startAuthentication on the client.
import type { PublicKeyCredentialRequestOptionsJSON } from '@simplewebauthn/server';
import { NextFunction, Request, Response } from "express";
import { ValidatedRequest } from "@oauth/validate";
import { rpID } from '@webauthn/constants';

/**
 * Generate WebAuthn authentication options.
 *
 * Takes no request: authentication needs no user input, which is what lets the
 * SSR login handler inline the result and open the passkey prompt with no
 * network round-trip. It also touches no database, so /authorize still renders
 * when MariaDB is down. (Registration options do hit the database and do need
 * a username, which is why those stay a POST.)
 */
export async function makeLoginOptions(): Promise<PublicKeyCredentialRequestOptionsJSON> {
	// const passkeys = await Database.query('CALL get_passkeys()').selectOne();

    return generateAuthenticationOptions({
        rpID,
        // Require users to use a previously-registered authenticator
        allowCredentials: []
        // passkeys.map(passkey => ({
        //     id: passkey.id,
        //     transports: passkey.transports,
        // })),
    });

    // (Pseudocode) Remember this challenge for this user
    // login_sessions.set(state, options.challenge);
}

export async function getLoginOptions(req: ValidatedRequest, res: Response, next: NextFunction) : Promise<void>;
export async function getLoginOptions(req: Request, res: Response, next: NextFunction) : Promise<void>;

/**
 * Send WebAuthn authentication options
 */
export async function getLoginOptions(_req: ValidatedRequest | Request, res: Response, _next: NextFunction) {
	res.status(200).json(await makeLoginOptions());
}