# Contributing

```sh
task setup     # pnpm install --frozen-lockfile
task check     # typecheck, unit tests, boundaries, catalog, report, doctor
task conformance
```

Rules that matter more than style:

1. **The copied engine stays vendor-free.** No Refuseless URL, model id or quirk
   belongs in `packages/runtime` or `packages/dev`. Those are copied from
   `ai-integrations` and pinned by `ai-integrations.lock.json`; change them
   upstream and take a new tag.
2. **The vendor surface is one package.** `packages/provider` owns every fact;
   `adapters/*` stay at four lines.
3. **The fixture is a real capture.** `task capture` writes it; never hand-edit a
   record to make a test pass.
4. **Tests encode evidence.** A test asserting a capability must be traceable to
   a line in `docs/EVIDENCE.md`.
5. **No new runtime dependencies** unless the alternative is worse. The engine
   uses Node built-ins only.
6. **A `PACK_SCHEMA_VERSION` bump needs a migration note** in `docs/SYNC.md`,
   because every downstream repo will have to apply it.

Commit messages: imperative subject, and say what changed for a host when the
pack changes.
