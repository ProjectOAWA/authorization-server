import { describe, it, expect } from "vitest";
import request from "supertest";
import { createApp } from "./app";

// Uses the real middleware stack rather than a bare express() so cookie and
// rate-limit behaviour is actually exercised.
const app = createApp();

const CHALLENGE = "a".repeat(43);
const VALID_QUERY =
    `client_id=test-client&code_challenge=${CHALLENGE}&code_challenge_method=S256`;

describe("Express app", () => {
    it("Server is up and responding", async () => {
        const response = await request(app).get("/test");
        expect(response.status).toBe(200);
        expect(response.text).toBe("Hello World");
    });
});

describe("GET /authorize", () => {
    it("starts no session when no params are given", async () => {
        const res = await request(app).get("/authorize");

        expect(res.status).toBe(200);
        expect(res.headers["set-cookie"]).toBeUndefined();
    });

    it("rejects a partial parameter set", async () => {
        const res = await request(app).get("/authorize?client_id=test-client");
        expect(res.status).toBe(400);
        expect(res.body.error).toMatch(/Invalid OAuth/);
    });

    it("sets a session cookie scoped to / for a valid request", async () => {
        const res = await request(app).get(`/authorize?${VALID_QUERY}`);

        expect(res.status).toBe(200);
        const cookie = res.headers["set-cookie"][0];
        expect(cookie).toMatch(/^oauth_request_id=/);
        // Regression guard: a cookie scoped to /authorize is never sent to the
        // endpoints the login page posts to, so linkState would reject every
        // request as a stale session.
        expect(cookie).toMatch(/Path=\//);
        expect(cookie).toMatch(/HttpOnly/);
        expect(cookie).toMatch(/Secure/);
    });
});
