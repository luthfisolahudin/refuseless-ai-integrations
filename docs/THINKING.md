# Thinking formats and measured effort

Two separate questions, deliberately not merged:

1. **Format** - how does this provider spell "turn thinking on"? Declared in its
   catalog, mapped by `packages/runtime/contract/src/thinking.ts`.
2. **Effort** - which value actually buys more thinking on this exact route?
   Measured per model, never inferred.

## Format

Refuseless's catalog does not name a thinking format. The pack sets
`defaultThinkingFormat: "openai"` because the route is `/chat/completions` and it
takes the OpenAI `reasoning_effort` field; the accepted values are
`off`, `low`, `high`, `max`, and anything else is rejected with `400`
(`docs.refuseless.com/guides/reasoning.md`, checked 2026-12-01).

| Declared | Pi equivalent | Status |
|---|---|---|
| _(none)_ | `openai` | assumed by the pack from the wire, not measured |

Because the format maps, a model's declared `reasoning_efforts` becomes its menu.
That is a **declaration**: the vendor says the levels are accepted, not that they
differ in depth.

## Effort sources

| Source | Meaning | Provenance |
|---|---|---|
| measured (`effort.ts`) | a probe compared levels on this route | `measured` |
| declared by the catalog (`reasoning_efforts`) | the route publishes an effort enum | `catalog` |
| curated (`curated.ts`) | a fact the catalog cannot express | `curated` |

A measured value always wins. A declared menu maps each level to itself.

## Measured effort

`packages/provider/src/effort.ts` is **empty**. The one-shot checks on
2026-12-01 (`docs/EVIDENCE.md`) show the route returns a reasoning channel and
accepts levels, but one prompt per level cannot separate depth from prompt noise.
A ladder needs `task probe:effort` with three samples per level, interleaved.

Two levels deserve their own note:

- **`off` is a level, not a switch.** It appears in `reasoning_efforts` for the
  DeepSeek ids and is absent for GLM, Kimi and MiniMax. The pack maps presence of
  `off` to `thinkingCanDisable`, so a model that rejects `off` never advertises an
  off switch.
- **`reasoning_default` is not a menu value.** It is what the route applies when
  the field is unset (`low` on every current model); it is not evidence that `low`
  differs from `high`.

## Verdicts

Same table as the upstream engine:

| Verdict | Meaning | Action |
|---|---|---|
| `mapped` | the highest level produced the largest signal | add the entry |
| `no-observable-difference` | signals within the noise floor | ship **no** menu |
| `inverted` | a lower level produced more thinking | map the level that buys depth, note the inversion |
| `unsupported` | every level rejected with 400/422 | no menu; record the rejection |
| `inconclusive` | billing/quota/outage, or fewer than two levels accepted | fix the account and re-run |
