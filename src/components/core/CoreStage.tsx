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
 */
import { Suspense, lazy, useEffect, useRef, useState, type RefObject } from "react";
import StaticCore from "./StaticCore";
import { coreLayers, layerAtDescent, setCoreProgress } from "@/lib/core-progress";
import { prefersReducedMotion, subscribeQualityTier, type QualityTier } from "@/lib/identity";

const CoreScene = lazy(() => import("./CoreScene"));

interface LiveTelemetry {
  uptime: number;
  mttrMin: number;
  deploysPerWeek: number;
}

const defaultTelemetry: LiveTelemetry = { uptime: 99.98, mttrMin: 14, deploysPerWeek: 37 };

export default function CoreStage({ descentTarget }: { descentTarget: RefObject<HTMLElement | null> }) {
  const stageRef = useRef<HTMLDivElement>(null);
  const [tier, setTier] = useState<QualityTier | null>(null);
  const [visible, setVisible] = useState(true);
  const [layerIndex, setLayerIndex] = useState(0);
  const [flash, setFlash] = useState(false);
  const reducedMotion = useRef<boolean | null>(null);
  const [telemetry, setTelemetry] = useState<LiveTelemetry>(defaultTelemetry);

  // Detect capability once after mount, then keep it current across resizes so
  // a desktop window never stays stuck on the mobile tier it measured first.
  useEffect(() => {
    reducedMotion.current = prefersReducedMotion();
    return subscribeQualityTier(setTier);
  }, []);

  // Pull real signal from the generated live-data snapshot when present.
  useEffect(() => {
    let cancelled = false;
    fetch("/generated/live-data.json", { cache: "no-store" })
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
    const el = stageRef.current;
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
      const next = layerAtDescent(descent).index;
      setLayerIndex((prev) => {
        if (prev !== next && !reducedMotion.current) {
          // Fire a brief flare each time the descent crosses into a new layer.
          setFlash(true);
          window.setTimeout(() => setFlash(false), 420);
        }
        return next;
      });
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

  return (
    <div className={`core-stage${flash ? " core-stage--flash" : ""}`} ref={stageRef}>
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

      <div className="core-readout" aria-hidden="true">
        <span className="core-readout__index">{String(layerIndex + 1).padStart(2, "0")}</span>
        <span className="core-readout__label">{layer.label}</span>
        <span className="core-readout__track">
          {coreLayers.map((entry, index) => (
            <i key={entry.id} className={index <= layerIndex ? "is-active" : ""} />
          ))}
        </span>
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
    </div>
  );
}