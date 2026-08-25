import { describe, it, expect, vi } from "vitest";
import type { Request, Response, NextFunction } from "express";
import { startSession } from "./session";
import type { ValidatedRequest } from "./validate";

const oauth = {
    client_id: "test-client",
    code_challenge: "x".repeat(43),
    code_challenge_method: "S256",
    redirect_uri: new URL("https://localhost/login_success"),
} as unknown as ValidatedRequest["oauth"];

function run(req: Partial<Request>) {
    const cookie = vi.fn();
    const next = vi.fn() as unknown as NextFunction;
    startSession(req as Request, { cookie } as unknown as Response, next);
    return { cookie, next };
}

describe("startSession", () => {
    it("scopes the cookie to '/' so it reaches /webauthn and /user", () => {
        const { cookie } = run({ oauth } as Partial<Request>);

        expect(cookie).toHaveBeenCalledOnce();
        const [name, , options] = cookie.mock.calls[0];
        expect(name).toBe("oauth_request_id");
        // Regression guard: a cookie scoped to /authorize is never sent to the
        // endpoints the login page posts to, so linkState rejects every
        // request as a stale session.
        expect(options.path).toBe("/");
    });

    it("keeps the hardening flags", () => {
        const [, , options] = run({ oauth } as Partial<Request>).cookie.mock.calls[0];
        expect(options).toMatchObject({
            secure: true,
            httpOnly: true,
            sameSite: "strict",
            partitioned: true,
        });
    });

    it("reads the domain from HOST_DOMAIN, the name compose actually sets", () => {
        vi.stubEnv("HOST_DOMAIN", "example.test");
        const [, , options] = run({ oauth } as Partial<Request>).cookie.mock.calls[0];
        expect(options.domain).toBe("example.test");
        vi.unstubAllEnvs();
    });

    it("leaves the cookie host-only when HOST_DOMAIN is unset", () => {
        vi.stubEnv("HOST_DOMAIN", "");
        const [, , options] = run({ oauth } as Partial<Request>).cookie.mock.calls[0];
        expect(options.domain).toBeUndefined();
        vi.unstubAllEnvs();
    });

    it("sets no cookie in first-party mode", () => {
        const { cookie, next } = run({});
        expect(cookie).not.toHaveBeenCalled();
        expect(next).toHaveBeenCalledOnce();
    });
});
