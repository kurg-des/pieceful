export default function PencilArrow({ flip }: { flip?: boolean }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 64 28" className="pencil-svg" style={flip ? { transform: "scaleX(-1)" } : undefined}>
      <g filter="url(#arrow-pencil)">
        <path d="M4 15 C 18 12, 34 16, 56 13" />
        <path className="second" d="M5 13.5 C 20 14.5, 36 12, 55 14.5" />
        <path d="M44 4 C 49 8, 53 11, 57 13.5 C 52 16, 48 20, 43 24" />
        <path className="second" d="M45.5 5.5 C 50 9, 54 12.5, 56 14 C 51 17.5, 47.5 20, 44.5 22.5" />
      </g>
      <defs>
        <filter id="arrow-pencil"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="1" seed="4" /><feDisplacementMap in="SourceGraphic" scale="1.6" /></filter>
      </defs>
    </svg>
  );
}
