import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";

import { capabilityView, type RawRecord } from "@luthfisolahudin/ai-integrations-contract";

import { refuselessPack } from "../src/index.ts";

/**
 * Contract-level facts only: the provider package may not import the catalog, so
 * these assert what the pack reads out of a real payload. Projection, pricing
 * provenance and membership are covered by the engine's conformance suite and
 * `task check:catalog`, which run against the same fixture.
 */
const FIXTURE = JSON.parse(readFileSync(join(import.meta.dirname, "../fixtures/catalog.json"), "utf8")) as {
	data: RawRecord[];
};

const pack = refuselessPack;

function record(id: string): RawRecord {
	const found = FIXTURE.data.find((entry) => entry.id === id);
	assert.ok(found, `${id} is not in the fixture`);
	return found;
}

function read(id: string) {
	const raw = record(id);
	const view = capabilityView(raw, pack.fields);
	const hooked = pack.hooks?.normalize?.(raw) ?? {};
	return { raw, view, hooked };
}

test("the pack declares where its facts live and how to authenticate", () => {
	assert.equal(pack.id, "refuseless");
	assert.equal(pack.baseUrl, "https://api.refuseless.com/v1");
	assert.equal(pack.api, "openai-completions");
	assert.equal(pack.auth?.apiKeyEnv, "REFUSELESS_AI_API_KEY");
	assert.equal(pack.discovery.path, "/models");
	assert.ok(Object.keys(pack.fields ?? {}).length > 0);
	// The catalog names no format, so the pack has to name the one the route speaks.
	assert.equal(pack.defaultThinkingFormat, "openai");
});

test("limits, vision and efforts are read from the catalog as declared", () => {
	const glm = read("glm-5.3-abliterated");
	assert.equal(glm.view.contextWindow, 1_048_576);
	assert.equal(glm.view.vision, false, "vision:false is a real declaration, not silence");
	assert.deepEqual(glm.view.declaredEfforts, ["low", "high", "max"]);
	// The output cap is not in the catalog; nothing in the pack invents one.
	assert.equal(glm.view.maxOutput, undefined);

	const flash = read("glm-5.3-flash-abliterated");
	assert.equal(flash.view.vision, true);
	assert.equal(flash.view.contextWindow, 1_048_576);
});

test("reasoning is a declaration when the enum is present, and the off level is the switch", () => {
	const fast = read("deepseek-v4.1-flash-fast");
	assert.deepEqual(fast.view.declaredEfforts, ["off", "low", "high", "max"]);
	assert.equal(fast.hooked.reasoning, true);
	// `off` is a level in the model's own enum, so it is a real disable switch.
	assert.equal(fast.hooked.thinkingCanDisable, true);

	const glm = read("glm-5.3-abliterated");
	assert.equal(glm.hooked.thinkingCanDisable, undefined);

	// A record with no enum reasons about nothing and gets no menu.
	const bare = { id: "bare", object: "model", vision: true, context_length: 4096 };
	assert.equal(capabilityView(bare, pack.fields).declaredEfforts, undefined);
	assert.equal(pack.hooks?.normalize?.(bare)?.reasoning, false);
});

test("prices are passed through as USD per 1M tokens in the host's four fields", () => {
	const fast = read("deepseek-v4.1-flash-fast");
	// refuseless.com/models lists DeepSeek V4.1 Flash at $0.01 in / $0.08 out.
	assert.deepEqual(fast.hooked.cost, { input: 0.01, output: 0.08, cacheRead: 0.002 });
	// There is no cache-write rate; publishing a zero would invent a fact.
	assert.equal("cacheWrite" in (fast.hooked.cost ?? {}), false);

	const glm = read("glm-5.3-abliterated");
	assert.deepEqual(glm.hooked.cost, { input: 1, output: 2, cacheRead: 0.15 });
});

test("a record without pricing claims no price", () => {
	const bare = { id: "bare", object: "model", vision: false, context_length: 4096 };
	assert.equal("cost" in (pack.hooks?.normalize?.(bare) ?? {}), false);
});

test("the public-only id is excluded with a reason available to the filter", () => {
	assert.deepEqual(pack.filter?.excludeIds, ["kimi-k3.1-pro-abliterated-free"]);
	// It is a real record in the public list, which is why the exclusion is explicit.
	assert.doesNotThrow(() => record("kimi-k3.1-pro-abliterated-free"));
});

test("the fixture is a list envelope whose ids are unique", () => {
	const body = JSON.parse(readFileSync(join(import.meta.dirname, "../fixtures/catalog.json"), "utf8")) as {
		object?: string;
		data?: { id?: string }[];
	};
	assert.equal(body.object, "list");
	assert.ok((body.data?.length ?? 0) > 0);
	const ids = (body.data ?? []).map((entry) => entry.id);
	assert.equal(new Set(ids).size, ids.length, "the fixture contains duplicate ids");
});
