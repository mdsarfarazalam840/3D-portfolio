/**
 * Nuclear Player -> ListenBrainz scrobbler.
 *
 * Nuclear has no built-in scrobbling; its plugin Events API is the hook.
 * This plugin submits a "single listen" to ListenBrainz when a track
 * finishes. The portfolio widget then shows Nuclear plays next to Spotify
 * plays, tagged "Nuclear".
 *
 * Install: copy this folder into Nuclear's plugin directory, enable it in
 * Settings -> Plugins, then paste your ListenBrainz user token
 * (https://listenbrainz.org/settings/) into its settings.
 *
 * Nuclear compiles .ts plugins with esbuild-wasm, so this file is plain TS
 * with no imports beyond the SDK types (which are erased at compile time).
 */

import type { NuclearPluginAPI } from "@nuclearplayer/plugin-sdk";

const API = "https://api.listenbrainz.org/1/submit-listens";
const CATEGORY = "Integrations";

/**
 * Default token for the first install. It is empty in the repo; the local
 * build step (scripts/setup-nuclear-plugin.mjs) fills it in from
 * TB_TOKEN, which is gitignored. The UI setting always wins afterwards.
 */
const DEFAULT_TOKEN = "69bef3af-1c0d-43d1-8364-5ed901e53784";

type SubmitListen = {
  listened_at: number;
  track_metadata: {
    track_name: string;
    artist_name: string;
    release_name?: string;
    additional_info: {
      media_player: string;
      submission_client: string;
      music_service_name: string;
    };
  };
};

export default {
  async onLoad(api: NuclearPluginAPI) {
    await api.Settings.register([
      {
        id: "token",
        title: "ListenBrainz token",
        description: "User token from listenbrainz.org/settings/",
        category: CATEGORY,
        kind: "string",
        format: "token",
        widget: { type: "password", placeholder: "Paste your token" },
        default: DEFAULT_TOKEN,
      },
      {
        id: "enabled",
        title: "Scrobble to ListenBrainz",
        category: CATEGORY,
        kind: "boolean",
        widget: { type: "toggle" },
        default: true,
      },
    ]);

    const unsubscribe = api.Events.on("trackFinished", async (track) => {
      const enabled = (await api.Settings.get("enabled")) !== false;
      const token = String((await api.Settings.get("token")) ?? "").trim();
      if (!enabled || !token) return;

      const artist = track.artists?.[0]?.name ?? "Unknown artist";
      const listen: SubmitListen = {
        listened_at: Math.floor(Date.now() / 1000),
        track_metadata: {
          track_name: track.title,
          artist_name: artist,
          release_name: track.album?.title,
          additional_info: {
            media_player: "Nuclear",
            submission_client: "nuclear-listenbrainz",
            music_service_name: "Nuclear",
          },
        },
      };

      try {
        const res = await api.Http.fetch(API, {
          method: "POST",
          headers: {
            Authorization: `Token ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ listen_type: "single", payload: [listen] }),
        });
        if (res.status >= 200 && res.status < 300) {
          api.Logger.info(`Scrobbled "${track.title}" by ${artist} to ListenBrainz`);
        } else {
          api.Logger.error(`ListenBrainz submit failed: ${res.status} ${res.body}`);
        }
      } catch (err) {
        api.Logger.error(`ListenBrainz submit error: ${String(err)}`);
      }
    });

    return () => unsubscribe();
  },
};
