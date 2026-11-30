# Use this repository as a provider checkout

This repository is a downstream checkout of
[`ai-integrations`](https://github.com/luthfisolahudin/ai-integrations): it pins
the engine by tag and owns exactly one vendor package.

- Add another provider: follow the upstream
  [scaffold procedure](https://github.com/luthfisolahudin/ai-integrations/blob/main/docs/ADDING-A-PROVIDER.md)
  in a new checkout.
- Change this provider: edit `packages/provider`, never `packages/runtime` or
  `packages/dev`.
- Take an engine update: see [SYNC](SYNC.md).
- Install it in a host: see [INSTALL](INSTALL.md).
