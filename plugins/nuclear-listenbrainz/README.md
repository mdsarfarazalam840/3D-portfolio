# ListenBrainz Scrobbler for Nuclear Player

Nuclear has no built-in scrobbling. This plugin submits every finished track to [ListenBrainz](https://listenbrainz.org), the same feed the portfolio's live audio widget reads, so Nuclear plays show up next to Spotify plays (tagged **Nuclear**).

## Install (the path that works)

Nuclear loads plugins from a **folder** containing `package.json` plus an entry file:

1. Prepare a local copy with your token baked in (from the repo root):
   ```
   TB_TOKEN=<your listenbrainz token> node scripts/setup-nuclear-plugin.mjs
   ```
   This writes `plugins/nuclear-listenbrainz-local/` (gitignored). The folder
   must not start with a dot: Nuclear's picker skips hidden directories.
2. In Nuclear: **Settings → Plugins → Installed → Add Plugin**, select that folder.
3. Toggle **ListenBrainz Scrobbler** on. If you skipped step 1, paste your token
   (from <https://listenbrainz.org/settings/>) into the plugin's **ListenBrainz token** setting instead.

## If Nuclear won't start after a bad install

The log (`%APPDATA%\com.nuclearplayer\Nuclear.log`) will show a line like
`Failed to load plugin: ... plugins\nuclear-listenbrainz\1.0.0\package.json ... cannot find the file`.
That means a registry entry points at a folder that no longer exists. Nuclear keeps
its plugin registry in `plugins.json` under
`%APPDATA%\com.nuclearplayer\`. Close Nuclear, remove the `nuclear-listenbrainz`
entry from that file (or delete the stale folder), and start it again.

## Why it may not appear

- Nuclear needs a folder with a valid `package.json`: `name`, `version`, `description`, `author` and an existing `main` file are required.
- The entry is TypeScript compiled by Nuclear with esbuild-wasm; a syntax error in it fails silently in the UI and logs under Settings → Logs.
- After editing the source, use the plugin's **Reload** button (store plugins have no reload).

## Verify

Play a track to the end in Nuclear, then open <https://listenbrainz.org/user/kekebija1/>: the listen appears within seconds. The portfolio widget refreshes on its next poll (60s).

## How it works

- Subscribes to Nuclear's `trackFinished` event.
- `POST https://api.listenbrainz.org/1/submit-listens` with `listen_type: "single"`.
- Tags listens with `music_service_name: "Nuclear"`, which the portfolio's `spotify-proxy` worker maps to the "Nuclear" badge.
- Uses `api.Http.fetch` (Tauri's native HTTP), so there are no CORS issues.
