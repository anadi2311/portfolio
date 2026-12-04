/**
 * The mark: a 2×2 block with its last cell still being seated, in amber.
 * The whole site in one glyph: something built, one gap left to fill.
 */
export function BrandMark({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 18 18" aria-hidden className={className} fill="none">
      <rect x="1" y="1" width="7" height="7" rx="1.6" fill="var(--ink)" />
      <rect x="10" y="1" width="7" height="7" rx="1.6" fill="var(--ink)" />
      <rect x="1" y="10" width="7" height="7" rx="1.6" fill="var(--ink)" />
      <rect
        x="10.5"
        y="10.5"
        width="6"
        height="6"
        rx="1.4"
        stroke="var(--ink-3)"
        strokeWidth="1"
        strokeDasharray="1.6 1.4"
      />
      <rect x="11.6" y="9.1" width="6" height="6" rx="1.4" fill="var(--lamp)" />
    </svg>
  );
}
