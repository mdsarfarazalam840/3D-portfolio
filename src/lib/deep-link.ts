/**
 * Deep links into the Core descent.
 *
 * Every depth layer is addressable: `#edge`, `#network`, `#cluster`, `#pod`,
 * `#core`, or a precise `?depth=0.62`. The hero scroll listener in CoreStage
 * reports the active layer back here, which keeps the URL in sync with what the
 * visitor is actually looking at, so any moment can be copied and shared.
 */
import { coreLayers } from "./core-progress";

export type LayerId = (typeof coreLayers)[number]["id"];

export function isLayerId(value: string): value is LayerId {
  return coreLayers.some((layer) => layer.id === value);
}

/** Midpoint descent for a layer, the most representative scroll position. */
export function descentForLayer(id: LayerId): number {
  const index = coreLayers.findIndex((layer) => layer.id === id);
  if (index < 0) return 0;
  return (index + 0.5) / coreLayers.length;
}

/** Resolve the requested deep link from a location, if any. */
export function requestedDepth(location: Pick<Location, "hash" | "search">): {
  layer: LayerId | null;
  depth: number | null;
} {
  const rawDepth = new URLSearchParams(location.search).get("depth");
  if (rawDepth !== null) {
    const parsed = Number.parseFloat(rawDepth);
    if (Number.isFinite(parsed)) {
      return { layer: null, depth: Math.min(Math.max(parsed, 0), 1) };
    }
  }
  const hash = location.hash.replace(/^#/, "").toLowerCase();
  if (hash && isLayerId(hash)) {
    return { layer: hash, depth: descentForLayer(hash) };
  }
  return { layer: null, depth: null };
}

/**
 * Keep the URL in sync with the visible layer without adding history entries.
 *
 * Passing `null` clears the hash only when it currently names a Core layer, so
 * unrelated anchors (`#top`, `#contact`) are left alone.
 */
export function syncLayerToUrl(id: LayerId | null) {
  if (typeof window === "undefined") return;
  const url = new URL(window.location.href);
  const current = url.hash.replace(/^#/, "").toLowerCase();
  if (!id) {
    if (!current || !isLayerId(current)) return;
    url.hash = "";
    window.history.replaceState(window.history.state, "", url);
    return;
  }
  if (current === id && !url.searchParams.has("depth")) return;
  url.searchParams.delete("depth");
  url.hash = id;
  window.history.replaceState(window.history.state, "", url);
}
