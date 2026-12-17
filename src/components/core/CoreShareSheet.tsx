/**
 * Share sheet for the Core descent.
 *
 * Opened from the layer readout (or the palette): every depth layer is a
 * copyable deep link, and the current depth gets the native share sheet where
 * the browser supports it. Each row carries the OG card preview the link will
 * render when pasted into a chat.
 */
import { useState } from "react";
import { coreLayers } from "@/lib/core-progress";
import { copyText } from "@/lib/clipboard";

interface CoreShareSheetProps {
  open: boolean;
  activeIndex: number;
  onClose: () => void;
}

export default function CoreShareSheet({ open, activeIndex, onClose }: CoreShareSheetProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const layerUrl = (id: string) => {
    const url = new URL(window.location.href);
    url.searchParams.delete("depth");
    url.hash = id;
    return url.toString();
  };

  const copy = async (id: string) => {
    const ok = await copyText(layerUrl(id));
    if (!ok) return;
    setCopiedId(id);
    window.setTimeout(() => setCopiedId(null), 1600);
  };

  const nativeShare = async (id: string, label: string) => {
    const url = layerUrl(id);
    if (navigator.share) {
      try {
        await navigator.share({ title: `The Core · ${label}`, url });
        return;
      } catch {
        // User cancelled or share failed: fall back to copying.
      }
    }
    await copy(id);
  };

  if (!open) return null;

  return (
    <div className="core-share" role="dialog" aria-modal="true" aria-label="Share a depth layer" onClick={onClose}>
      <div className="core-share__panel" onClick={(event) => event.stopPropagation()}>
        <p className="core-share__title">
          Share a layer
          <button type="button" className="core-share__close" onClick={onClose} aria-label="Close share sheet">
            ×
          </button>
        </p>
        <ul className="core-share__list">
          {coreLayers.map((layer, index) => (
            <li key={layer.id} className={index === activeIndex ? "is-active" : ""}>
              <a
                className="core-share__layer"
                href={`#${layer.id}`}
                onClick={(event) => {
                  event.preventDefault();
                  onClose();
                  window.location.hash = layer.id;
                }}
              >
                <img
                  alt=""
                  className="core-share__thumb"
                  loading="lazy"
                  src={new URL(`og/og-layer-${layer.id}.png`, document.baseURI).toString()}
                  width={120}
                  height={63}
                />
                <span className="core-share__meta">
                  <strong>
                    {String(index + 1).padStart(2, "0")} · {layer.label}
                  </strong>
                  <small>{layer.detail}</small>
                </span>
              </a>
              <button
                type="button"
                className="core-share__copy"
                onClick={() => nativeShare(layer.id, layer.label)}
                aria-label={`Share ${layer.label} layer`}
              >
                {copiedId === layer.id ? "Copied ✓" : "Share"}
              </button>
            </li>
          ))}
        </ul>
        <p className="core-share__hint">Deep links open the site at that depth. Each renders its own preview card.</p>
      </div>
    </div>
  );
}
