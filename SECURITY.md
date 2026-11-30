# Security

This repository contains no credentials.

- API keys are read from the environment variable named by the pack
  (`REFUSELESS_AI_API_KEY`). Nothing is written to disk by this project.
- The fixture is a sanitised `/models` payload: it carries model ids, limits,
  modalities, effort enums and prices, and no account identifier, key or header.
- Live checks (`task check:catalog -- --live`, `task probe:*`, `pnpm verify:live`)
  run locally and read the key from your environment. They are not part of CI,
  and `verify-live.ts` never prints the key.
- `task check` runs a secret-shaped-literal scan over the repository.

If you find a leaked credential in the repository or its history, open an issue
without quoting the value, or contact the maintainer directly.
