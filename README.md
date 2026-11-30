# Refuseless integrations

Live model discovery and OpenAI Chat Completions for [Refuseless](https://refuseless.com/models),
shared by Pi and OpenCode. The catalog is read from
`https://api.refuseless.com/v1/models`; no model list is maintained by hand.

Built on [`ai-integrations`](https://github.com/luthfisolahudin/ai-integrations):
`packages/runtime` and `packages/dev` are copied from its releases and pinned by
`ai-integrations.lock.json`.

Refuseless serves an OpenAI-compatible chat API over a named lineup of open
weights, with or without refusal behaviour removed. This integration uses that
chat API; it does not emulate the Anthropic Messages route, the Responses route,
or the credit/top-up endpoints.

## What this repo owns

| Path | Contents |
|---|---|
| `packages/provider/src/pack.ts` | base URL, key, field aliases, exclusion, price mapping |
| `packages/provider/src/curated.ts` | (empty — the catalog declares everything it states) |
| `packages/provider/src/effort.ts` | (empty until a route is measured) |
| `packages/provider/src/invariants.ts` | capability ground truth from the vendor's pages |
| `packages/provider/fixtures/` | one captured public catalog |
| `packages/provider/test/` | field mapping, price units, invariants, fallback |
| `adapters/pi`, `adapters/opencode` | four-line host wiring |
| `verify-live.ts` | one tiny chat request per effort level, never printing the key |

Everything else is copied from `ai-integrations` and pinned by the lock.

## Install

### Pi

```jsonc
// ~/.pi/agent/settings.json
{ "extensions": ["<path-to-checkout>/adapters/pi/src/index.ts"] }
```

### OpenCode

```jsonc
// opencode.json
{ "plugins": ["file://<path-to-checkout>"] }
```

The package manifest resolves its adapter. See `docs/INSTALL.md`.

Authentication: `REFUSELESS_AI_API_KEY`. Keys start with `abl_`.

## Verify

```sh
task setup
task check            # typecheck, unit tests, conformance, invariants, doctor
task check:catalog    # project the fixture, assert the invariants
task capture          # re-capture the fixture from the live catalog (needs a key)
task report --write   # regenerate docs/PROVIDERS.md
task pricing          # print the T3 Code price block for this provider
pnpm verify:live      # one small request per effort level on deepseek-v4.1-flash-fast
```

## Behaviour worth knowing

- **Prices are USD per 1M tokens** and already discounted; the catalog sends the
  rate billed now. Cache reads have their own rate; cache writes are free and
  have no field.
- **`reasoning_effort` accepts only `off`, `low`, `high`, `max`.** Any other value
  is rejected with `400`, and a level the model does not list is rejected too.
- **Images must be inline base64 data URLs**, and only on models with
  `vision: true`. A remote URL is rejected.
- **The public list carries one id the keyed catalog does not serve**
  (`kimi-k3.1-pro-abliterated-free`); it answers `404 model_not_found`, so it is
  excluded explicitly.
- **Keyless discovery can be answered with `403`** by the CDN on some networks, so
  the key is always sent when one resolves.

## License

MIT.
