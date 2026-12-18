export function CoverArt({ id }: { id: string }) {
  if (id === "liner") {
    return (
      <svg viewBox="0 0 320 200" aria-hidden="true">
        <rect width="320" height="200" fill="oklch(0.26 0.05 250)" />
        <rect x="36" y="48" width="70" height="90" rx="6" fill="oklch(0.48 0.13 256)" />
        <circle cx="200" cy="108" r="52" fill="oklch(0.42 0.06 250)" stroke="oklch(0.82 0.12 205)" strokeWidth="3" />
        <circle cx="200" cy="108" r="28" fill="oklch(0.22 0.04 256)" />
      </svg>
    );
  }
  if (id === "pxz-annual" || id === "pxz-concave" || id === "pxz-beam" || id === "pxz-shaft") {
    return (
      <svg viewBox="0 0 320 200" aria-hidden="true">
        <rect width="320" height="200" fill="oklch(0.24 0.045 250)" />
        <ellipse cx="160" cy="132" rx="70" ry="22" fill="oklch(0.32 0.04 250)" />
        <path d="MD0108 128 L128 52 H192 L212 128 Z" fill="oklch(0.42 0.08 250)" />
        <path d="MD0132 56 L160 118 L188 56 Z" fill="oklch(0.5 0.06 70)" />
        <rect x="148" y="28" width="24" height="28" rx="3" fill="oklch(0.55 0.1 250)" />
        <rect x="40" y="150" width="70" height="18" rx="3" fill="oklch(0.64 0.14 85)" />
      </svg>
    );
  }
  if (id === "safe") {
    return (
      <svg viewBox="0 0 320 200" aria-hidden="true">
        <rect width="320" height="200" fill="oklch(0.24 0.04 72)" />
        <polygon points="160,36 268,168 52,168" fill="oklch(0.64 0.14 72)" />
        <rect x="148" y="88" width="24" height="48" rx="3" fill="oklch(0.2 0.03 72)" />
        <circle cx="160" cy="152" r="8" fill="oklch(0.2 0.03 72)" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 320 200" aria-hidden="true">
      <rect width="320" height="200" fill="oklch(0.28 0.05 250)" />
      <ellipse cx="160" cy="108" rx="78" ry="50" fill="oklch(0.5 0.1 250)" stroke="oklch(0.82 0.12 205)" strokeWidth="3" />
      <rect x="40" y="88" width="28" height="40" rx="4" fill="oklch(0.42 0.08 256)" />
    </svg>
  );
}
