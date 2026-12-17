# ListenBrainz Scrobbler for Nuclear Player

Nuclear has no built-in scrobbling. This plugin submits every finished track to [ListenBrainz](https://listenbrainz.org), which is the same feed the portfolio's live audio widget reads, so Nuclear plays show up next to Spotify plays (tagged **Nuclear**).

## Install

1. Copy this folder somewhere permanent, e.g. `~/nuclear-plugins/nuclear-listenbrainz`.
2. In Nuclear: **Settings → Plugins**, add the folder, enable **ListenBrainz Scrobbler**.
3. Get your user token from <https://listenbrainz.org/settings/> and paste it into the plugin's **ListenBrainz token** setting.

## Verify

Play a track to the end in Nuclear, then open
<https://listenbrainz.org/user/kekebija1/>: the listen appears within seconds.
The portfolio widget refreshes on its next poll (60s).

## How it works

- Subscribes to Nuclear's `trackFinished` event (fires when a track finishes naturally).
- `POST https://api.listenbrainz.org/1/submit-listens` with `listen_type: "single"`.
- Marks listens with `music_service_name: "Nuclear"`, which the portfolio's
  `spotify-proxy` worker maps to the "Nuclear" player badge.
- Uses `api.Http.fetch` (Tauri's native HTTP), so there are no CORS issues.
