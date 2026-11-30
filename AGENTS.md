# refuseless-ai-integrations

## What this repo is

A provider checkout for **Refuseless** (`https://api.refuseless.com/v1`), shared by
Pi and OpenCode. The lineup is read from `/v1/models`; no model list is maintained
by hand.

The catalog declares limits, vision, the effort enum and per-1M USD prices. It
never names a thinking format, so the pack names `openai` — the route is
`/chat/completions` and `reasoning_effort` is what it takes.

## Read first

- `docs/DESIGN.md` — why membership, metadata and behaviour are three questions.
- `docs/STRUCTURE.md` — the package cut and the import matrix.
- `docs/SYNC.md` — how a provider repo takes template updates.
- `docs/ADDING-A-PROVIDER.md` — the long form of the `add-provider` skill.
- `docs/THINKING.md` — declared formats, measured efforts, and the evidence rule.
- `docs/AUDITING.md` — how to check a catalog against the vendor, and why a hint never decides a capability.
- `docs/EVIDENCE.md` — this repo's probe log.

## Packages and layers

Four words decide where a line of code goes:

| Word | Meaning | Package |
|---|---|---|
| facts | vendor data and measurements | `packages/provider` |
| policy | vendor-neutral rules and contracts | `packages/runtime/contract` |
| mechanics | I/O that applies policy to facts | `packages/runtime/catalog` |
| adapters | host wiring (thin) | `adapters/pi`, `adapters/opencode` |
| factories | reusable host adapters | `packages/runtime/pi`, `packages/runtime/opencode` |

Import rules, enforced by `workspace:*` deps and `task check:boundaries`:

- `packages/runtime/contract` imports nothing from this repo.
- `packages/runtime/catalog` may not import a provider.
- `packages/provider` may not import a catalog or an adapter.
- an adapter may not import another adapter.
- `packages/dev/cli` may not import a factory or an adapter.
- `packages/dev/conformance` may import everything, and is the only package that does.
- Import across packages by package name, never by relative path. Package names
  follow one grammar: `@luthfisolahudin/<project>-integrations-<role>`. The head
  token names the owner (`ai-integrations` upstream, `refuseless` here), so
  `ai-integrations-pi` is the factory and `refuseless-integrations-pi` is wiring.
- A package that needs the vendor imports it through `#provider`, an alias each
  consumer package maps to `src/provider.ts`, which re-exports
  `../../../provider/src/index.ts`.

`packages/runtime/**` and `packages/dev/**` are release-owned, copied from
`ai-integrations`. `ai-integrations.lock.json` lists each of those files with its
sha256, so editing one is a lock violation, not a quiet fork. Change them upstream
and take a new tag; see `docs/SYNC.md`.

## Commands

```sh
task check            # engine verify + typecheck + tests + boundaries + catalog + report + doctor
task check:catalog    # project the fixture/live catalog, assert invariants
task probe:effort     # measure thinking/effort for one model (needs an API key)
task probe:routes     # which wire routes the endpoint exposes
task report --write   # regenerate docs/PROVIDERS.md
task capture          # re-capture the catalog fixture from the live API (needs a key)
task sync:upstream    # copy packages/runtime + packages/dev from a tagged release
task doctor           # symlink pair, AGENTS.md, skills, vendor shape
task pricing          # T3 Code price block: print, --check, or --write
```

## Hard invariants

1. **Never invent a capability.** Unknown stays unknown; a guessed `vision` or
   `contextWindow` shows up as `default` provenance and is reviewed in a diff.
2. **Never invent an effort.** An effort menu requires a declared or measured
   value and a supported wire format.
3. **Never derive reasoning or vision from a regex on the model id.**
4. **Membership is discovered.** A pack may pin a small fallback so a provider is
   never registered empty, and nothing else.
5. **`packages/provider` is the only vendor surface.** No vendor URL, header, or
   model id belongs anywhere else.
6. **Generated files are not edited.** `docs/PROVIDERS.md` is output.
7. **No credentials in the repo.** Keys come from the environment named in the
   pack; fixtures are sanitised payloads.
8. **`packages/contract`'s public surface changes only with a
   `PACK_SCHEMA_VERSION` bump**, plus a migration note in `docs/SYNC.md`.

## Change protocol

Fixture first, then invariants, then the projection test, then the code:

1. capture a real payload into `packages/provider/fixtures/`;
2. declare where the facts live in `packages/provider/src/pack.ts`;
3. write the invariant from the vendor's docs, not from the catalog;
4. run `task check:catalog`, then `task probe:effort` if the model reasons;
5. append an evidence line with the date, the command, and the observed signal;
6. run `task check` before claiming the change is done.

## Human decisions

Ask before: bumping `PACK_SCHEMA_VERSION`, deleting a
fallback id, choosing an effort mapping when the probe is inconclusive, or
turning a `default` provenance into a `curated` one.

## Vendor notes

`docs/REPO.md` records Refuseless's quirks; `docs/EVIDENCE.md` holds the endpoint,
price-unit and provider-exclusion evidence.
