import { PACK_SCHEMA_VERSION, definePack } from "@luthfisolahudin/ai-integrations-contract";

import { curated } from "./curated.ts";
import { FALLBACK } from "./fallback.ts";

const BASE_URL = "https://api.refuseless.com/v1";
const USER_AGENT = "refuseless-ai-integrations/0.1";

/**
 * Refuseless publishes its lineup at `/v1/models` with an OpenAI-shaped envelope,
 * so discovery is declarative: no hook, no second view, no merge.
 *
 * Everything the catalog states is read verbatim and nothing else is claimed:
 *
 * - `context_length` is the whole window; the catalog never states an output cap,
 *   so `maxOutput` stays a labelled default (or a models.dev hint) rather than
 *   borrowing a sibling's number.
 * - `vision` is a real per-model boolean, `false` included. It decides only image
 *   input; a remote image URL is rejected by the route.
 * - `reasoning_efforts` is the vendor's own accepted enum (`off|low|high|max`).
 *   The catalog never names the format, but `/chat/completions` takes
 *   `reasoning_effort`; see `docs/EVIDENCE.md`.
 * - `pricing` is USD per 1M tokens, already in the host's unit. Cache writes are
 *   free and the catalog publishes no rate for them.
 *
 * The list is public, but the endpoint answers `403` to a keyless request from
 * some networks (Cloudflare), so the key is sent whenever one resolves.
 */
export const refuselessPack = definePack({
	schemaVersion: PACK_SCHEMA_VERSION,
	id: "refuseless",
	name: "Refuseless",
	baseUrl: BASE_URL,
	api: "openai-completions",
	auth: { kind: "bearer", apiKeyEnv: "REFUSELESS_AI_API_KEY" },
	discovery: {
		path: "/models",
		timeoutMs: 10_000,
		userAgent: USER_AGENT,
	},
	fields: {
		contextWindow: ["context_length"],
		vision: ["vision"],
		// An array is not a boolean, so the value itself is read in `normalize`;
		// the alias exists so `declared.reasoning` is true and the provenance stays
		// `catalog` instead of falling through to a models.dev hint.
		reasoning: ["reasoning_efforts"],
		efforts: ["reasoning_efforts"],
	},
	filter: {
		// The public list carries one id the keyed catalog does not serve; it answers
		// `404 model_not_found` on chat, so it never reaches a picker.
		excludeIds: ["kimi-k3.1-pro-abliterated-free"],
		nonChatPattern: "(^|[-_/])(embed|embedding|rerank)([-_/]|$)",
		dropOffline: true,
	},
	// The catalog names no thinking format. The route is `/chat/completions` and
	// `reasoning_effort` demonstrably changes the reasoning channel; see the probe
	// in docs/EVIDENCE.md. Without this, an absent format suppresses every effort
	// control in both hosts.
	defaultThinkingFormat: "openai",
	fallback: FALLBACK.map((id) => ({ id })),
	curated,
	// Every record carries its own window; these defaults only describe the pinned
	// fallback while the service is unreachable.
	defaults: { contextWindow: 1_048_576, maxOutput: 131_072 },
	brands: {
		deepseek: "DeepSeek",
		glm: "GLM",
		kimi: "Kimi",
		minimax: "MiniMax",
	},
	hooks: {
		normalize(record) {
			const efforts = Array.isArray(record.reasoning_efforts) ? record.reasoning_efforts : [];
			const pricing = record.pricing as
				| { input_per_m?: unknown; cached_input_per_m?: unknown; output_per_m?: unknown }
				| undefined;
			return {
				reasoning: efforts.length > 0,
				// `off` is a level in the enum, not a separate switch.
				...(efforts.includes("off") ? { thinkingCanDisable: true } : {}),
				// Rates are already USD per 1M tokens, the host's unit. Cache writes are
				// free at Refuseless (no write rate, no cache-creation usage field), so
				// the field is omitted rather than published as an invented zero.
				...(pricing !== undefined &&
				typeof pricing.input_per_m === "number" &&
				typeof pricing.output_per_m === "number"
					? {
							cost: {
								input: pricing.input_per_m,
								output: pricing.output_per_m,
								...(typeof pricing.cached_input_per_m === "number"
									? { cacheRead: pricing.cached_input_per_m }
									: {}),
							},
						}
					: {}),
			};
		},
	},
	hosts: {
		pi: { smallModel: "deepseek-v4.1-flash-fast" },
		opencode: { package: "@opencode/ai/providers/openai-compatible", smallModel: "deepseek-v4.1-flash-fast" },
	},
});
