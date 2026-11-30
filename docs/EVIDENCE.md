# Evidence log — Refuseless

Every measured claim in this repo lands here: one line, with the date, the
command, and what was observed. If a line is missing, the claim does not exist.

## Format

```
- YYYY-MM-DD `<provider>/<model>`: <what was measured>, <observed signal>, <verdict>.
```

## Catalog shape (2026-12-01)

`GET https://api.refuseless.com/v1/models` returns an OpenAI list envelope:

```json
{ "object": "list", "data": [ { "id": "...", "object": "model", "created": 1796058743,
  "owned_by": "refuseless", "abliterated": true, "vision": true,
  "context_length": 1048576, "reasoning_efforts": ["off", "low", "high", "max"],
  "reasoning_default": "low",
  "pricing": { "currency": "USD", "input_per_m": 0.01, "cached_input_per_m": 0.002,
               "output_per_m": 0.08 } } ] }
```

- Public list: **9 models**. Keyed list (`Authorization: Bearer abl_...`):
  **8 models**. The difference is `kimi-k3.1-pro-abliterated-free`, which is
  public but answers `404 model_not_found` on `/chat/completions`. See
  `docs/REPO.md`; the pack excludes it.
- Every record carries `vision`, `context_length`, `reasoning_efforts` and
  `pricing`. **No record carries an output cap** (`max_completion_tokens`,
  `max_output_tokens`, `top_provider` are all absent), so `maxOutput` is a
  labelled `default` in every projection.
- `gemma-4-26b-storyteller` was present at 2026-11-30 16:32 (262,144 context) and
  absent at 2026-12-01 09:00 while `https://refuseless.com/models` still listed
  it. Membership is discovered from the API, so the fixture follows the API and
  no invariant pins that id.
- The catalog sends no ETag, so `discovery.etag` is off for this pack.

Commands: `pnpm capture:fixtures`, then `node -e` over the fixture for the counts.

## Price unit (2026-12-01)

`pricing` is **USD per 1M tokens**, which is already the host's unit; the pack
passes the numbers through without conversion. Checked against the vendor table
at `https://refuseless.com/models` on 2026-12-01:

| id | vendor page | catalog `input_per_m` / `output_per_m` |
|---|---|---|
| `glm-5.3-abliterated` | $1.00 / $2.00 | 1 / 2 |
| `glm-5.3-flash-abliterated` | $0.12 / $0.50 | 0.12 / 0.5 |
| `deepseek-v4.1-flash-abliterated` | $0.12 / $0.45 | 0.12 / 0.45 |
| `deepseek-v4.1-flash-fast` | $0.01 / $0.08 | 0.01 / 0.08 |
| `minimax-m3.1-flash` | $0.02 / $0.08 | 0.02 / 0.08 |
| `kimi-k3.1-pro` | $0.25 / $2.50 | 0.25 / 2.5 |
| `kimi-k3.1-pro-abliterated` | $1.50 / $3.00 | 1.5 / 3 |

There is no cache-write rate on any record, and the vendor documents cache
writes as free (`docs.refuseless.com/api/models.md`: "Writing to the cache is
free: there is no cache-write rate"). `cacheWrite` is therefore left unset.

## Effort

The catalog declares the accepted enum per model (`off`, `low`, `high`, `max`)
but names no format. `pnpm verify:live` on 2026-12-01 against
`deepseek-v4.1-flash-fast` (the only model any live check touches):

| request | status | signal |
|---|---|---|
| no `reasoning_effort` | 200 | 39 reasoning chars |
| `reasoning_effort: "low"` | 200 | 41 reasoning chars |
| `reasoning_effort: "max"` | 200 | 28 reasoning chars |
| `reasoning_effort: "medium"` | 400 `bad_request` | rejected, as documented |

Two conclusions, and one deliberate non-conclusion:

- The route **honours the enum**: a declared level is accepted, and an
  undeclared one (`medium`) is rejected with `400`. That is why the pack reads
  `reasoning_efforts` as a declared menu and names the `openai` format.
- **There is no measured slope.** `max` produced fewer reasoning characters than
  `low` on the same prompt, which is prompt noise, not an inversion. One sample
  per level cannot separate depth from noise, so `MEASURED_WIRE_EFFORT` stays
  empty and no id is promoted to `effort.ts`. Run
  `task probe:effort -- --model deepseek-v4.1-flash-fast --levels off,low,high,max --samples 3`
  before claiming a ladder.


## Curated facts

None. The catalog declares limits, vision, the effort enum and prices; the only
fact it omits (the output cap) has no vendor page to cite, so it stays a
labelled default rather than a curated guess.

## Routing

The integration uses `/chat/completions` only. `docs.refuseless.com/api/messages.md`
and `/api/responses.md` describe the same models on the other two routes, and
`task probe:routes` will report them, but no model here needs them: chat is
available for every id in the catalog.
