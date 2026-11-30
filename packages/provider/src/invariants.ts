import type { ModelFacts } from "@luthfisolahudin/ai-integrations-contract";

export interface CapabilityInvariant {
	readonly id: string;
	readonly expected: Readonly<Record<string, boolean | number | string>>;
	readonly note: string;
}

/**
 * Ground truth for facts the Refuseless catalog can be checked against.
 *
 * The catalog declares these per model, and the vendor documents agree, so each
 * invariant is a pin against a silent regression (a dropped field rendering as a
 * `default` guess) rather than a correction. The `vision: false` pin matters most:
 * an omitted field would let models.dev promote an image capability the route
 * does not have, and that fails only when someone sends an image.
 *
 * An invariant may name a model the catalog currently omits: the engine reports
 * those instead of failing, so a fact can wait for the id to come back. Gemma 4
 * 26B Storyteller was served on 2026-11-30 and had been withdrawn by 2026-12-01
 * while the vendor's model page still listed it, which is exactly the case a
 * membership assertion would get wrong.
 *
 * See `docs/EVIDENCE.md` for the capture and the vendor page behind each row.
 */
export const CAPABILITY_INVARIANTS: readonly CapabilityInvariant[] = [
	{
		id: "glm-5.3-abliterated",
		expected: { vision: false, reasoning: true, contextWindow: 1_048_576 },
		note: "docs.refuseless.com/models lists GLM 5.3 Abliterated as text-only at 1,048,576 context; the catalog's vision:false is first-party here.",
	},
	{
		id: "glm-5.3-flash-abliterated",
		expected: { vision: true, reasoning: true, contextWindow: 1_048_576 },
		note: "docs.refuseless.com/models: GLM 5.3 Flash Abliterated accepts images at 1,048,576 context.",
	},
	{
		id: "deepseek-v4.1-flash-abliterated",
		expected: { vision: true, reasoning: true, contextWindow: 1_048_576 },
		note: "docs.refuseless.com/models: DeepSeek V4.1 Flash Abliterated accepts images at 1,048,576 context.",
	},
	{
		id: "deepseek-v4.1-flash-fast",
		expected: { vision: true, reasoning: true, contextWindow: 1_048_576 },
		note: "docs.refuseless.com/models: DeepSeek V4.1 Flash on standard weights accepts images at 1,048,576 context.",
	},
];

export type { ModelFacts };
