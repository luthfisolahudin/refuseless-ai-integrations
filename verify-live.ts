/**
 * Live verification against the real API.
 *
 *   pnpm verify:live
 *
 * Sends a few tiny requests to **one** model — `deepseek-v4.1-flash-fast`, the
 * pinned small model — and checks the two things a pack can get wrong without a
 * unit test noticing: that discovery returns a catalog the pack can read, and
 * that the wire accepts the effort values the catalog declares.
 *
 * It reads the key exactly like the integration does and never prints it. Only
 * that one model is exercised: every live request is billed, and the other ids do
 * not change what this check proves.
 */
import { discover, resolveApiKey } from "./packages/runtime/catalog/src/index.ts";

import { refuselessPack } from "./packages/provider/src/index.ts";

const MODEL = "deepseek-v4.1-flash-fast";

const key = resolveApiKey(refuselessPack);
if (key === undefined) {
	console.error(`No key. Set ${refuselessPack.auth?.apiKeyEnv ?? "(none declared)"}.`);
	process.exit(2);
}

const base = refuselessPack.baseUrl.replace(/\/+$/, "");
const headers = {
	Authorization: `Bearer ${key}`,
	"Content-Type": "application/json",
	Accept: "application/json",
	...(refuselessPack.discovery.userAgent === undefined ? {} : { "User-Agent": refuselessPack.discovery.userAgent }),
};
const signal = AbortSignal.timeout(60_000);

// 1 — discovery
const { raw } = await discover(refuselessPack, { apiKey: key, signal });
const ids = raw.map((record) => String(record.id));
console.log(`catalog: ${ids.length} model(s) — ${ids.join(", ")}`);
if (!ids.includes(MODEL)) {
	console.error(`${MODEL} is not in the live catalog; nothing else to check.`);
	process.exit(1);
}

// 2 — the declared effort enum is accepted on the wire, and a model without the
// level is rejected by the route rather than silently accepted.
type Body = {
	error?: { code?: string; message?: string };
	choices?: { message?: { content?: string; reasoning_content?: string } }[];
	usage?: { completion_tokens?: number; completion_tokens_details?: { reasoning_tokens?: number } };
};

async function chat(label: string, body: Record<string, unknown>): Promise<number> {
	const response = await fetch(`${base}/chat/completions`, {
		method: "POST",
		headers,
		body: JSON.stringify({
			model: MODEL,
			messages: [{ role: "user", content: "Reply with exactly: ok" }],
			max_tokens: 24,
			stream: false,
			...body,
		}),
		signal,
	});
	const text = await response.text();
	const parsed = (text.length === 0 ? {} : JSON.parse(text)) as Body;
	const reasoning =
		parsed.usage?.completion_tokens_details?.reasoning_tokens ?? parsed.choices?.[0]?.message?.reasoning_content?.length ?? 0;
	const note = parsed.error?.code === undefined ? `reasoning ${reasoning}` : parsed.error.code;
	console.log(`${label}: ${response.status} (${note})`);
	return response.status;
}

const accepted = await chat("chat, no effort", {});
const low = await chat("chat, effort low", { reasoning_effort: "low" });
const max = await chat("chat, effort max", { reasoning_effort: "max" });
// `medium` is not in the vendor's enum; a route that accepts it is not reading
// the enum it publishes.
const rejected = await chat("chat, effort medium", { reasoning_effort: "medium" });

const failures: string[] = [];
if (accepted !== 200) failures.push(`a plain chat call returned ${accepted}`);
if (low !== 200 || max !== 200) failures.push("a declared effort level was rejected");
if (rejected !== 400) failures.push(`an undeclared level returned ${rejected}, expected 400`);

if (failures.length > 0) {
	for (const failure of failures) console.error(`✖ ${failure}`);
	process.exitCode = 1;
} else {
	console.log(`\n${MODEL}: discovery, chat and the declared effort enum all behave as documented.`);
}
