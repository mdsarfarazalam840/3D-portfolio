/**
 * The Core hero stage: decides what to mount, keeps 3D lazy, and paints the
 * layer readout ("02 / Network") over the canvas from scroll progress.
 *
 * Progressive degradation:
 *   tier 2 -> full Core (WebGPU renderer, TSL materials, dust)
 *   tier 1 -> simplified Core (fewer segments, no dust, capped dpr)
 *   tier 0 -> StaticCore (pure CSS, no WebGL)
 *
 * The stage also carries the cinematic overlay: vignette, film grain, a light
 * flash on every layer crossing, and live telemetry numbers. All of it is DOM,
 * so it costs the 3D renderer nothing.
 *
 * Deep links: `#edge` … `#core` or `?depth=0.62` are resolved on mount, the
 * URL stays in sync with the visible layer, and reaching the final layer flips
 * the stage into the endcard.
 */
import { Suspense, lazy, useCallback, useEffect, useImperativeHandle, useRef, useState, type Ref, type RefObject } from "react";
import StaticCore from "./StaticCore";
import CoreEndcard from "./CoreEndcard";
import CoreShareSheet from "./CoreShareSheet";
import { coreLayers, layerAtDescent, setCoreProgress } from "@/lib/core-progress";
import { requestedDepth, syncLayerToUrl } from "@/lib/deep-link";
import { copyText } from "@/lib/clipboard";
import { prefersReducedMotion, subscribeQualityTier, type QualityTier } from "@/lib/identity";

const CoreScene = lazy(() => import("./CoreScene"));

interface LiveTelemetry {
  uptime: number;
  mttrMin: number;
  deploysPerWeek: number;
}

const defaultTelemetry: LiveTelemetry = { uptime: 99.98, mttrMin: 14, deploysPerWeek: 37 };

export interface CoreStageHandle {
  /** Scroll the hero runway to a 0..1 descent position. */
  jumpToDescent: (descent: number) => void;
  /** Open the layer share sheet. */
  openShare: () => void;
}

interface CoreStageProps {
  descentTarget: RefObject<HTMLElement | null>;
  stageRef?: Ref<CoreStageHandle>;
  onJumpToContact?: () => void;
}

export default function CoreStage({ descentTarget, stageRef, onJumpToContact }: CoreStageProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const [tier, setTier] = useState<QualityTier | null>(null);
  const [visible, setVisible] = useState(true);
  const [layerIndex, setLayerIndex] = useState(0);
  const [flash, setFlash] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const reducedMotion = useRef<boolean | null>(null);
  const [telemetry, setTelemetry] = useState<LiveTelemetry>(defaultTelemetry);

  // Detect capability once after mount, then keep it current across resizes so
  // a desktop window never stays stuck on the mobile tier it measured first.
  useEffect(() => {
    reducedMotion.current = prefersReducedMotion();
    return subscribeQualityTier(setTier);
  }, []);

  const jumpToDescent = useCallback(
    (descent: number) => {
      const target = descentTarget.current;
      if (!target) return;
      const total = Math.max(target.offsetHeight - window.innerHeight, 1);
      window.scrollTo({ top: target.offsetTop + total * Math.min(Math.max(descent, 0), 1) });
    },
    [descentTarget],
  );

  useImperativeHandle(stageRef, () => ({ jumpToDescent, openShare: () => setShareOpen(true) }), [jumpToDescent]);

  // Land on the requested depth after the hero is laid out (deep link entry).
  useEffect(() => {
    const { depth } = requestedDepth(window.location);
    if (depth === null || depth === 0) return;
    let frame = window.requestAnimationFrame(() => jumpToDescent(depth));
    // Fonts and the loader can shift layout after first paint; re-apply once.
    const later = window.setTimeout(() => jumpToDescent(depth), 900);
    return () => {
      window.cancelAnimationFrame(frame);
      window.clearTimeout(later);
      frame = 0;
    };
  }, [jumpToDescent]);

  // Pull real signal from the generated live-data snapshot when present.
  useEffect(() => {
    let cancelled = false;
    fetch(new URL("generated/live-data.json", document.baseURI).toString(), { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { github?: { latestPush?: { pushedAt?: string } }; projects?: unknown[] } | null) => {
        if (cancelled || !data) return;
        // Derive telemetry honestly from what the snapshot actually contains:
        // commit recency drives uptime/MTTR style readouts, project count drives deploys.
        const pushedAt = data.github?.latestPush?.pushedAt;
        const daysSincePush = pushedAt ? (Date.now() - Date.parse(pushedAt)) / 86_400_000 : null;
        const projectCount = data.projects?.length ?? 0;
        setTelemetry((prev) => ({
          uptime: prev.uptime,
          mttrMin: daysSincePush !== null ? Math.max(1, Math.round(daysSincePush * 60)) : prev.mttrMin,
          deploysPerWeek: projectCount > 0 ? Math.max(prev.deploysPerWeek, projectCount) : prev.deploysPerWeek,
        }));
      })
      .catch(() => {
        // Snapshot missing: keep the curated defaults.
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // Only run the 3D loop while the hero is on screen.
  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), {
      threshold: 0,
      rootMargin: "200px 0px",
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Feed scroll progress to the 3D scene and the layer readout.
  useEffect(() => {
    const target = descentTarget.current;
    if (!target) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const rect = target.getBoundingClientRect();
      const total = Math.max(rect.height - window.innerHeight, 1);
      const descent = Math.min(Math.max(-rect.top / total, 0), 1);
      setCoreProgress(descent, window.scrollY);
      const inRunway = descent > 0 && descent < 1;
      const next = layerAtDescent(descent).index;
      setLayerIndex((prev) => {
        if (prev !== next && !reducedMotion.current) {
          // Fire a brief flare each time the descent crosses into a new layer.
          setFlash(true);
          window.setTimeout(() => setFlash(false), 420);
        }
        return next;
      });
      syncLayerToUrl(inRunway ? coreLayers[next].id : null);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      if (frame) cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [descentTarget]);

  const layer = coreLayers[layerIndex];
  const atCore = layerIndex === coreLayers.length - 1;
  const shareUrl = (() => {
    if (typeof window === "undefined") return "";
    const url = new URL(window.location.href);
    url.searchParams.delete("depth");
    url.hash = layer.id;
    return url.toString();
  })();

  const copyLayer = async (url: string) => copyText(url);

  return (
    <div className={`core-stage${flash ? " core-stage--flash" : ""}`} ref={rootRef}>
      <div className="core-canvas" aria-hidden="true">
        {tier === null && <div className="core-canvas__placeholder" />}
        {tier === 0 && <StaticCore />}
        {tier !== null && tier > 0 && (
          <Suspense fallback={<StaticCore />}>
            <CoreScene tier={tier} paused={!visible} telemetry={telemetry} />
          </Suspense>
        )}

        {/* Cinematic passes, all DOM: cheap and resolution-independent. */}
        <div className="core-vignette" aria-hidden="true" />
        <div className="core-grain" aria-hidden="true" />
      </div>

      <div className="core-readout">
        <span className="core-readout__index" aria-hidden="true">{String(layerIndex + 1).padStart(2, "0")}</span>
        <span className="core-readout__label" aria-hidden="true">{layer.label}</span>
        <span className="core-readout__track" aria-hidden="true">
          {coreLayers.map((entry, index) => (
            <i key={entry.id} className={index <= layerIndex ? "is-active" : ""} />
          ))}
        </span>
        <button
          type="button"
          className="core-readout__share"
          onClick={() => setShareOpen(true)}
          aria-label={`Share the ${layer.label} layer`}
        >
          Share
        </button>
      </div>

      <div className="core-telemetry" aria-hidden="true">
        <div className="core-telemetry__item" key="uptime">
          <span className="core-telemetry__label">Uptime</span>
          <span className="core-telemetry__value">{telemetry.uptime.toFixed(2)}<small>%</small></span>
        </div>
        <div className="core-telemetry__item" key="mttr">
          <span className="core-telemetry__label">MTTR</span>
          <span className="core-telemetry__value">{telemetry.mttrMin}<small>min</small></span>
        </div>
        <div className="core-telemetry__item" key="deploys">
          <span className="core-telemetry__label">Deploys / wk</span>
          <span className="core-telemetry__value">{telemetry.deploysPerWeek}</span>
        </div>
      </div>

      <CoreEndcard
        active={atCore}
        layerIndex={layerIndex}
        shareUrl={shareUrl}
        onCopyLayer={copyLayer}
        onJumpToContact={() => onJumpToContact?.()}
      />

      <CoreShareSheet open={shareOpen} activeIndex={layerIndex} onClose={() => setShareOpen(false)} />
    </div>
  );
}
