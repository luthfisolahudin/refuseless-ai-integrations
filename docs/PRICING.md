# Pricing

Refuseless prices are published by the catalog, per 1M tokens, in USD, with any
active discount already applied. That is exactly the host's unit, so the pack
passes the numbers through.

## Where a price comes from, in order

1. **`curated`** (`packages/provider/src/curated.ts`) — an explicit override.
   Empty here.
2. **The catalog** — `packages/provider/src/pack.ts` maps
   `pricing.input_per_m` → `input`, `pricing.cached_input_per_m` → `cacheRead`,
   `pricing.output_per_m` → `output`.
3. **models.dev** — a hint, only for a record whose catalog entry carries no
   `pricing`. Its `cost` is a vote across every gateway, so it is not a contract.
4. **`default`** — zero, which Pi requires numerically and reports show as a dash.

`task report --write` prints `cost/1M` and `price-src`, so a hint is never mistaken
for a vendor rate.

## What is deliberately not mapped

- **`cacheWrite`.** Refuseless has no cache-write rate and no cache-creation
  usage field; the vendor documents writes as free. A published zero would be an
  invented fact, so the field is omitted and Pi receives its placeholder.
- **`long_context`.** Some records carry tiered rates above a prompt threshold
  (`threshold`, then `input_per_m`/`output_per_m`). The host model has one
  input/output pair, and silently applying a tier to the wrong request size is
  worse than showing the flat rate. A record's flat rate is what is mapped.
- **`regular`.** Present only while a discount runs; it is the pre-discount rate,
  not what a call costs now.
- **`currency`.** Every record says `USD`. A record in another currency would be
  wrong to pass through, and the pack only reads the three number fields; add a
  guard before serving a catalog that changes this.

## T3 Code usage estimates

```sh
task pricing                  # dry run: print the JSON fragment
task pricing -- --write       # merge into ~/.t3/userdata/settings.json
task pricing -- --check       # compare; exit 1 on drift
task pricing -- --write --prune
task pricing -- --live        # price from the live catalog instead of the fixture
```

Keys are `<providerId>/<modelId>`, so this repo only ever touches
`refuseless/...`. Other providers' entries and every other settings key are
preserved.
