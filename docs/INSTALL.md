# Install this provider

Run `pnpm install --frozen-lockfile` with the Node version in `.node-version`, and
export `REFUSELESS_AI_API_KEY` in the environment that launches your host. Keys
start with `abl_`.

In Pi, load `adapters/pi/src/index.ts` as an extension:

```jsonc
// ~/.pi/agent/settings.json
{ "extensions": ["<absolute-checkout-path>/adapters/pi/src/index.ts"] }
```

In OpenCode, add the checkout directory as a file plugin. The package manifest
resolves its adapter:

```jsonc
// opencode.json
{ "plugins": ["file:///<absolute-checkout-path>"] }
```

Use an absolute file URL such as `file:///C:/Code/refuseless-ai-integrations` on
Windows or `file:///home/me/code/refuseless-ai-integrations` on Linux.

Verify with `pi --list-models`, `opencode models`, and `pnpm run check:catalog -- --live`.

Discovery needs a key on some networks even though the model list is public: the
CDN answers `403` to a keyless request. With no key, the host registers the pinned
fallback model from `packages/provider/src/fallback.ts` and refreshes once a key is
available.
