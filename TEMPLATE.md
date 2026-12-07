# Copied engine

[Update the copied engine](docs/SYNC.md) using a release tag from the upstream
template. This checkout is pinned to `v2.9.0`; the vendor surface
(`packages/provider`, `adapters/*`, `scripts/capture-fixtures.ts`,
`verify-live.ts`) is owned here and is never overwritten by a sync.
