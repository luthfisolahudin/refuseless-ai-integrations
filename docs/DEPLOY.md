# How the key reaches each host

`REFUSELESS_AI_API_KEY` is a bearer token (`abl_...`). It is read from the
process environment of the host that loads this checkout. There is no credential
file, and this repo never writes one.

A host gets the key in the environment of the process that starts it:

| Host | Windows | Linux |
|---|---|---|
| Pi | user environment variable | exported by the login shell (`~/.config/shell/private.local.sh`) |
| OpenCode | the `env` block in `~/.config/opencode/service.json` | the same file on the desktop session |

OpenCode's background service is started by the desktop session, not by a login
shell, so an exported variable in `.zshrc`/`.bashrc` never reaches it. Merge the
key into `service.json`:

```jsonc
// ~/.config/opencode/service.json
{
  "password": "…",
  "env": {
    "GUTSAI_API_KEY": "…",
    "REFUSELESS_AI_API_KEY": "abl_…"
  }
}
```

Then restart the service so it re-reads the file and reloads plugins:

```sh
opencode service restart
opencode models | grep ^refuseless/     # expect one line per model
```

A service started before the key existed loads this plugin **without** the key.
Discovery then fails closed to the pinned fallback, and exactly one model
(`refuseless/deepseek-v4.1-flash-fast`) appears. Seeing one model is the symptom
of a missing key, not of a broken catalog.

## Why discovery needs the key too

`GET /v1/models` is public, but the CDN answers `403` to keyless requests from
some networks. Sending the key gets the same list plus any account-private models,
so the integration always sends it. A keyless host is expected to serve only the
fallback.
