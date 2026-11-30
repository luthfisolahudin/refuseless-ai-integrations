# Vendor notes — Refuseless

Repo-owned. Things a future reader would otherwise rediscover the hard way.

- Base URL: `https://api.refuseless.com/v1`. The API is OpenAI-compatible on
  `/chat/completions`; `/messages` (Anthropic) and `/responses` also exist on the
  same models, and this integration only uses chat.
- Key: `REFUSELESS_AI_API_KEY`, sent as `Authorization: Bearer abl_...`. There is
  no credential file and no OAuth flow.
- **`GET /v1/models` is public, but the CDN answers `403` to keyless requests
  from some networks** (observed from a residential link on 2026-11-30 and
  2026-12-01, `server: cloudflare`). Sending a key gets `200` from the same
  network, so the pack always sends one and discovery works through the same
  path as inference. A keyless checkout is expected to fall back to the pinned
  model, not to a browseable lineup.
- **The keyed list is the public list plus account-private models.** On
  2026-12-01 the public list had 9 ids and a keyed list had 8: the extra public id
  `kimi-k3.1-pro-abliterated-free` is not served to every account and answers
  `404 model_not_found` on chat. The pack excludes it by id, because absence from
  one account's view is not evidence that the id is retired.
- **The public view is captured into the fixture, not the keyed view**, so a
  private model on one account never becomes a fact about the product. Use the
  exclude list for anything the public list advertises and chat refuses.
- **Membership changes without notice.** `gemma-4-26b-storyteller` was served at
  2026-11-30 16:32 and absent at 2026-12-01 09:00 while
  `https://refuseless.com/models` still listed it. Never pin a membership
  assertion on a model the vendor's page names but the API omits.
- **`pricing` is USD per 1M tokens, already discounted**, with an optional
  `regular` block when a sale is running. Read `input_per_m`, `cached_input_per_m`
  and `output_per_m`. There is **no cache-write rate** and no cache-creation
  usage field, so `cacheWrite` stays unset rather than published as a zero.
  `long_context` rates are ignored: the host model has one input/output price and
  a tier silently applied to the wrong request size is worse than no tier.
- **`reasoning_effort` accepts only `off`, `low`, `high`, `max`.** `minimal`,
  `medium` and `xhigh` are rejected with `400`. The per-model
  `reasoning_efforts` array is the full truth: a level the model omits is
  rejected, and `reasoning_default` is applied when the field is unset.
- **`reasoning_effort` has no measured slope here.** On 2026-12-01
  `deepseek-v4.1-flash-fast` answered 200 for the unset default, `low` and `max`
  and 400 for `medium`; the reasoning-channel length moved by prompt noise, not by
  level (`max` produced fewer characters than `low` on the same prompt). The route
  validates the enum, but a ladder is unproven. See `docs/EVIDENCE.md`; the model
  ships with the catalog's declared menu and no measured entry.
- **Images must be inline base64 data URLs.** A remote `https://` image URL is
  rejected with `400`; a model declaring `vision: false` has its images replaced
  with a note and the call runs on the text.
- **A `402` is a credit balance, not a routing failure.** `available` can be `0`
  while a request still succeeds on promo or plan credits; the `insufficient_credits`
  error is the only proof that the account cannot pay.
- **There is no quota to report.** `/v1/credits` gives absolute USD amounts and no
  allowance, so any `usedPercent` would be invented. See `QUOTA.md`.
