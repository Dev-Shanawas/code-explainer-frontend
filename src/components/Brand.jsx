/** The logo: lines of code, with one marked by a highlighter. */
export function Brand() {
  return (
    <div className="brand">
      <svg viewBox="0 0 32 32" aria-hidden="true">
        <rect width="32" height="32" rx="7" fill="#fff" />
        <path d="M5 13h22v7H5z" fill="#ffe45c" />
        <path
          d="M8 9h11M8 16.5h16M8 24h8"
          fill="none"
          stroke="#16171a"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
      </svg>
      <h1>Code Explainer</h1>
    </div>
  );
}
