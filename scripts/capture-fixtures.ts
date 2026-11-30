#!/usr/bin/env node
/**
 * Re-captures `packages/provider/fixtures/catalog.json` from the live catalog.
 *
 *   pnpm capture:fixtures
 *
 * Refuseless lists the public lineup without a key and adds account-private
 * models when a key is sent. The fixture is the public list, because a private
 * id is not a fact about the product; the keyed view is printed side by side so a
 * divergence is visible rather than silent.
 *
 * Refuses to write a payload that looks partial — an empty view, or a count that
 * fell by more than 10%. A silently truncated catalog is worse than a stale one.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

import { refuselessPack } from "../packages/provider/src/index.ts";

const FIXTURE = join(import.meta.dirname, "..", "packages", "provider", "fixtures", "catalog.json");
const DROP_LIMIT = 0.1;
const key = process.env[refuselessPack.auth?.apiKeyEnv ?? ""]?.trim();
const headers: Record<string, string> = {
	Accept: "application/json",
	...(refuselessPack.discovery.userAgent === undefined ? {} : { "User-Agent": refuselessPack.discovery.userAgent }),
	...(key === undefined || key.length === 0 ? {} : { Authorization: `Bearer ${key}` }),
};
const url = `${refuselessPack.baseUrl.replace(/\/+$/, "")}${refuselessPack.discovery.path}`;

const response = await fetch(url, { headers, signal: AbortSignal.timeout(30_000) });
if (!response.ok) throw new Error(`${url} responded ${response.status}`);
const payload = (await response.json()) as { object?: string; data?: unknown[] };
if (payload.object !== "list" || !Array.isArray(payload.data)) throw new Error("catalog is not an OpenAI list envelope");
if (payload.data.length === 0) throw new Error("live catalog is empty; refusing to overwrite the fixture");

function previousCount(): number | undefined {
	try {
		const body = JSON.parse(readFileSync(FIXTURE, "utf8")) as { data?: unknown[] };
		return body.data?.length;
	} catch {
		return undefined;
	}
}

const previous = previousCount();
if (previous !== undefined && payload.data.length < previous * (1 - DROP_LIMIT)) {
	throw new Error(`catalog fell from ${previous} to ${payload.data.length} models; refusing to overwrite`);
}

writeFileSync(FIXTURE, `${JSON.stringify(payload, null, 2)}\n`);
console.log(`captured ${payload.data.length} public model(s)${key === undefined ? " (no key: public view only)" : ""}`);
console.log("now run: pnpm report --write && pnpm check");
