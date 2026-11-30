# Quota

This checkout reports **no quota**. Refuseless bills prepaid credits, and
`GET /v1/credits` publishes `balance`, `reserved`, `available` and this key's
`key_spent` — absolute USD amounts. It publishes no allowance, so there is no
denominator and any `usedPercent` would be invented.

T3's HTTP quota protocol requires a percentage per window, so the honest answer
is to register no source instead of one that guesses. Read the balance directly
when you need it:

```sh
curl https://api.refuseless.com/v1/credits -H "Authorization: Bearer $REFUSELESS_AI_API_KEY"
```

The call is free and places no hold. `available` is what the next request can
reserve; `0` does not always mean the next request fails, because promo and plan
credits are billed outside `balance`.

If Refuseless later publishes an allowance, implement `hooks.quota` in
`packages/provider/src/pack.ts` returning one `HttpQuotaAccount` with `used` and
`limit` absolutes, and delete this file's first paragraph. See the upstream
`docs/ADDING-A-PROVIDER.md` for the protocol.
