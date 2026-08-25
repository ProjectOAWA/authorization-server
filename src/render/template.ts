// src/login/template.ts
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const PLACEHOLDER = "<!--@ssr-->";

// Split once at startup: the page is rendered on every login, and re-reading
// and re-scanning the file per request buys nothing.
const html = readFileSync(resolve(process.env.STATIC_DIR ?? "static", "index.html"), "utf8");
const [head, tail] = html.split(PLACEHOLDER);
if (tail === undefined) console.warn(`static/index.html is missing placeholder: ${PLACEHOLDER}`);

/**
 * '<' is the only character that can terminate the data block early, and in
 * JSON it appears only inside strings, where \u003c is an exact equivalent.
 */
const encode = (data: unknown) => JSON.stringify(data).replace(/</g, "\\u003c");

export const render = (data: unknown) =>
    `${head}<script id="bootstrap" type="application/json">${encode(data)}</script>${tail}`;
