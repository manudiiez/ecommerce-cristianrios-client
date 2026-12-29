/** Ilustración de la Tienda: todavía no hay foto propia. Para cambiarla por una
 * foto, usar `image` en WORLD_DOORS (world-doors.tsx). */
export function StoreIllustration({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 400 290"
      preserveAspectRatio="xMinYMax slice"
      className={className}
      role="img"
      aria-label="Dibujo de velas y una lámpara sobre una mesa"
    >
      <circle cx="286" cy="112" r="84" className="fill-surface max-sm:hidden" />
      <rect y="238" width="400" height="52" className="fill-line-strong" />
      {/* lámpara */}
      <path d="M250 58h84l28 78H222z" className="fill-spice" />
      <path d="M250 58h22l-18 78h-32z" className="fill-spice-deep" opacity=".25" />
      <rect x="288" y="136" width="8" height="34" className="fill-spice-deep" />
      <path
        d="M292 166c30 0 40 22 34 44-4 14-14 20-16 30h-36c-2-10-12-16-16-30-6-22 4-44 34-44z"
        className="fill-clay-deep"
      />
      {/* vela grande */}
      <rect x="46" y="118" width="54" height="122" rx="5" className="fill-rose" />
      <path d="M46 130c10 0 8 26 18 26s7-16 16-16 9 12 20 6v-28H46z" className="fill-rose-soft" />
      <path d="M73 118v-12" className="stroke-ink" strokeWidth="3" strokeLinecap="round" />
      <path d="M73 66c12 16 14 24 14 30a14 14 0 0 1-28 0c0-6 2-14 14-30z" className="fill-spice" />
      <path d="M73 84c6 8 6 11 6 14a6 6 0 0 1-12 0c0-3 0-6 6-14z" className="fill-surface" />
      {/* vela chica */}
      <rect x="112" y="166" width="66" height="74" rx="5" className="fill-surface" />
      <rect x="112" y="190" width="66" height="26" className="fill-clay" />
      <path d="M145 166v-10" className="stroke-ink" strokeWidth="3" strokeLinecap="round" />
      <path d="M145 116c11 15 13 22 13 28a13 13 0 0 1-26 0c0-6 2-13 13-28z" className="fill-spice" />
      <path d="M145 133c5 7 6 10 6 13a6 6 0 0 1-12 0c0-3 1-6 6-13z" className="fill-surface" />
      {/* planta */}
      <path d="M188 214h44l-6 26h-32z" className="fill-moss" />
      <path
        d="M210 214c-4-22-20-26-24-26 0 16 10 26 24 26zM210 214c2-28 18-36 24-36 0 20-8 34-24 36z"
        className="fill-moss-deep"
      />
    </svg>
  );
}
