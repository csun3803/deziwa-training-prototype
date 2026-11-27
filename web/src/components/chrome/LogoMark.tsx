export function LogoMark() {
  return (
    <span className="logo-mark" aria-hidden="true">
      <svg width="26" height="26" viewBox="0 0 26 26" fill="none">
        <defs>
          <linearGradient id="mineral-logo" x1="0" y1="0" x2="26" y2="26">
            <stop stopColor="oklch(0.5 0.14 256)" />
            <stop offset="1" stopColor="oklch(0.82 0.125 205)" />
          </linearGradient>
        </defs>
        <rect x="1" y="1" width="24" height="24" rx="7" fill="url(#mineral-logo)" />
        <path d="M7 17.5 13 6l6 11.5" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M9.6 14h6.8" stroke="white" strokeWidth="1.4" strokeLinecap="round" opacity=".7" />
      </svg>
    </span>
  );
}
