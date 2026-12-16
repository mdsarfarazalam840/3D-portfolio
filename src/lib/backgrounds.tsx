"use client";
import React, { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

export type BackgroundId =
  | "depth-field"
  | "neural"
  | "aurora"
  | "particle-swarm"
  | "wave-grid"
  | "gradient-flow"
  | "lattice"
  | "ember-field";

export interface BackgroundDef {
  id: BackgroundId;
  name: string;
  icon: string;
  description: string;
  /** Accent used by the switcher preview chip. */
  accent: string;
}

export const backgrounds: BackgroundDef[] = [
  { id: "depth-field", name: "Depth", icon: "◈", description: "Full-page 3D particle depth field", accent: "#38E1FF" },
  { id: "neural", name: "Neural", icon: "◆", description: "Connected nodes with pointer influence", accent: "#6AE7FF" },
  { id: "aurora", name: "Aurora", icon: "✦", description: "Layered aurora waves with glow", accent: "#A6F4FF" },
  { id: "lattice", name: "Lattice", icon: "◇", description: "Volumetric wire lattice in perspective", accent: "#7EEBFF" },
  { id: "wave-grid", name: "Wave Grid", icon: "≋", description: "Undulating grid with ripples", accent: "#38E1FF" },
  { id: "particle-swarm", name: "Particles", icon: "●", description: "Floating particle swarm", accent: "#E9EDF2" },
  { id: "gradient-flow", name: "Gradient", icon: "◐", description: "Flowing signal gradients", accent: "#1B7E94" },
  { id: "ember-field", name: "Embers", icon: "✺", description: "Slow drifting embers with rare amber", accent: "#FFB454" },
];

/** The theme Depth falls back to when its 3D layer cannot run. */
const FALLBACK_THEME: BackgroundId = "neural";

const STORAGE_KEY = "portfolio-background";

function readStored(): BackgroundId | null {
  try {
    const value = localStorage.getItem(STORAGE_KEY);
    return backgrounds.some((b) => b.id === value) ? (value as BackgroundId) : null;
  } catch {
    return null;
  }
}

interface BackgroundCtx {
  currentBg: BackgroundId;
  setBg: (id: BackgroundId) => void;
  /**
   * True once the 3D depth field has failed this session (no WebGL, renderer
   * error). Depth then shows its CSS starfield fallback and a first-load
   * failure auto-switches to a canvas theme. The stored choice is untouched,
   * so a capable device still gets Depth next time.
   */
  depthUnavailable: boolean;
  reportUnavailable: () => void;
}

const BackgroundContext = createContext<BackgroundCtx>({
  currentBg: "depth-field",
  setBg: () => {},
  depthUnavailable: false,
  reportUnavailable: () => {},
});

export function BackgroundProvider({ children }: { children: ReactNode }) {
  const [currentBg, setCurrentBg] = useState<BackgroundId>("depth-field");
  const [depthUnavailable, setDepthUnavailable] = useState(false);

  // Restore the stored choice after mount (SSR-safe: no localStorage at render).
  useEffect(() => {
    const stored = readStored();
    if (stored) setCurrentBg(stored);
  }, []);

  const setBg = useCallback((id: BackgroundId) => {
    setCurrentBg(id);
    try {
      localStorage.setItem(STORAGE_KEY, id);
    } catch {
      // Private mode: the selection just won't persist.
    }
  }, []);

  const reportUnavailable = useCallback(() => {
    setDepthUnavailable(true);
    // Only a first failure pulls the user off Depth; after that, selecting
    // Depth shows the starfield fallback deliberately.
    setCurrentBg((prev) => (prev === "depth-field" ? FALLBACK_THEME : prev));
  }, []);

  const value = useMemo(
    () => ({ currentBg, setBg, depthUnavailable, reportUnavailable }),
    [currentBg, setBg, depthUnavailable, reportUnavailable],
  );

  return <BackgroundContext.Provider value={value}>{children}</BackgroundContext.Provider>;
}

export function useBackground() {
  return useContext(BackgroundContext);
}
