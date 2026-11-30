import type { ModelFacts } from "@luthfisolahudin/ai-integrations-contract";

/**
 * Facts the catalog cannot express.
 *
 * Empty: Refuseless declares context, vision, the effort enum and per-1M USD
 * prices on every record. A limit it does not state (the output cap) stays a
 * labelled default rather than a curated guess, because no vendor page publishes
 * a per-model completion cap to cite. See `docs/EVIDENCE.md`.
 */
export const curated: Record<string, Partial<ModelFacts>> = {};
