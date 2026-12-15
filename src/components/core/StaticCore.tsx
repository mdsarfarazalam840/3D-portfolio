/**
 * Tier 0 fallback: the Core drawn in pure CSS, no WebGL at all.
 *
 * Same rings, same palette, same breathing heart as the 3D scene, so a device
 * without WebGL still gets the identity rather than a blank box. Animation is
 * CSS-only and disabled under prefers-reduced-motion (see styles.css).
 */
export default function StaticCore() {
  return (
    <div className="static-core" aria-hidden="true">
      <span className="static-core__ring static-core__ring--outer" />
      <span className="static-core__ring static-core__ring--a" />
      <span className="static-core__ring static-core__ring--b" />
      <span className="static-core__ring static-core__ring--incident" />
      <span className="static-core__heart" />
    </div>
  );
}
