/**
 * Depth's floor: a pure-CSS star field that renders even where WebGL can't.
 * Shown when the 3D layer is unavailable (no WebGL context, renderer error),
 * so the default theme is never a blank page. Two parallax layers of stars
 * plus a slow signal drift, all compositor-friendly transforms.
 */
export function DepthFallback({ className }: { className?: string }) {
  return (
    <div className={`depth-fallback${className ? ` ${className}` : ""}`} aria-hidden="true">
      <div className="depth-fallback__stars depth-fallback__stars--far" />
      <div className="depth-fallback__stars depth-fallback__stars--near" />
      <div className="depth-fallback__glow" />
    </div>
  );
}
