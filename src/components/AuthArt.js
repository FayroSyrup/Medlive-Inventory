// decorative picture made with SVG shapes: a medical cross, a capsule, pills and a bottle
export default function AuthArt() {
  return (
    <svg viewBox="0 0 420 340" aria-hidden="true">
      <circle cx="330" cy="60" r="110" fill="rgba(255,255,255,0.08)" />
      <circle cx="60" cy="300" r="130" fill="rgba(255,255,255,0.07)" />

      {/* medical cross */}
      <rect x="165" y="30" width="90" height="250" rx="24" fill="#fff" />
      <rect x="85" y="110" width="250" height="90" rx="24" fill="#fff" />
      <rect x="181" y="46" width="58" height="218" rx="14" fill="#2563eb" />
      <rect x="101" y="126" width="218" height="58" rx="14" fill="#2563eb" />

      {/* capsule */}
      <g transform="rotate(-28 330 250)">
        <path d="M280 232h50v36h-50a18 18 0 0 1 0-36z" fill="#fff" />
        <path d="M330 232h50a18 18 0 0 1 0 36h-50z" fill="#5eead4" />
      </g>

      {/* pills */}
      <circle cx="75" cy="85" r="26" fill="#c7d2fe" />
      <rect x="62" y="83" width="26" height="4" rx="2" fill="#4f46e5" />
      <circle cx="120" cy="40" r="14" fill="#99f6e4" />

      {/* bottle */}
      <rect x="40" y="215" width="70" height="95" rx="12" fill="#e0e7ff" />
      <rect x="48" y="196" width="54" height="26" rx="8" fill="#4f46e5" />
      <rect x="50" y="245" width="50" height="38" rx="6" fill="#fff" />
      <rect x="58" y="255" width="34" height="5" rx="2.5" fill="#4338ca" />
      <rect x="58" y="266" width="24" height="5" rx="2.5" fill="#93c5fd" />
    </svg>
  );
}