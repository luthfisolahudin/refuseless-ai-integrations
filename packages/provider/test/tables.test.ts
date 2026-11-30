import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";

import { capabilityView, type RawRecord } from "@luthfisolahudin/ai-integrations-contract";

import { MEASURED_WIRE_EFFORT } from "../src/effort.ts";
import { FALLBACK } from "../src/fallback.ts";
import { CAPABILITY_INVARIANTS } from "../src/invariants.ts";
import { curated, refuselessPack } from "../src/index.ts";

const FIXTURE = JSON.parse(readFileSync(join(import.meta.dirname, "../fixtures/catalog.json"), "utf8")) as {
	data: RawRecord[];
};
const EVIDENCE = readFileSync(join(import.meta.dirname, "../../../docs/EVIDENCE.md"), "utf8");
const fixtureIds = new Set(FIXTURE.data.map((entry) => String(entry.id)));

test("every invariant names a model in the fixture and every expected fact matches it", () => {
	for (const invariant of CAPABILITY_INVARIANTS) {
		const raw = FIXTURE.data.find((entry) => entry.id === invariant.id);
		// An invariant may wait for a model the vendor withdrew: membership is
		// discovered, and `task check:catalog` reports the absence without failing.
		if (raw === undefined) {
			assert.ok(invariant.note.trim().length > 10, `${invariant.id} needs a note`);
			continue;
		}
		const view = capabilityView(raw, refuselessPack.fields);
		for (const [key, expected] of Object.entries(invariant.expected)) {
			const actual: unknown =
				key === "vision"
					? view.vision
					: key === "reasoning"
						? (refuselessPack.hooks?.normalize?.(raw)?.reasoning ?? false)
						: key === "contextWindow"
							? view.contextWindow
							: undefined;
			assert.equal(actual, expected, `${invariant.id} ${key}`);
		}
		assert.ok(invariant.note.trim().length > 10, `${invariant.id} needs a note`);
	}
});

test("the pinned fallback is a model the catalog lists", () => {
	assert.ok(FALLBACK.length > 0 && FALLBACK.length <= 3, "keep the fallback minimal");
	for (const id of FALLBACK) assert.ok(fixtureIds.has(id), `fallback "${id}" is not in the fixture`);
});

test("every curated id is known", () => {
	for (const id of Object.keys(curated)) {
		assert.ok(fixtureIds.has(id) || FALLBACK.includes(id), `curated entry "${id}" is unknown`);
	}
});

test("every measured effort has a line in docs/EVIDENCE.md", () => {
	for (const id of Object.keys(MEASURED_WIRE_EFFORT)) {
		assert.ok(EVIDENCE.includes(`\`${refuselessPack.id}/${id}\``), `${id} has no evidence line`);
	}
});

test("the vendor notes record where the quirks live", () => {
	assert.ok(existsSync(join(import.meta.dirname, "../../../docs/REPO.md")));
});

test("every catalog price is a positive rate in USD per 1M", () => {
	for (const entry of FIXTURE.data) {
		const pricing = (entry as { pricing?: { currency?: string; input_per_m?: number; output_per_m?: number } }).pricing;
		if (pricing === undefined) continue;
		assert.equal(pricing.currency, "USD", `${entry.id} price currency`);
		assert.ok((pricing.input_per_m ?? 0) > 0, `${entry.id} input rate`);
		assert.ok((pricing.output_per_m ?? 0) > 0, `${entry.id} output rate`);
	}
});
