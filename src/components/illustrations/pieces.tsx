


export function PawnShape() {
  return (
    <g fill="currentColor">
      <rect x="-30" y="-12" width="60" height="12" rx="6" />
      <path d="M -22 -12 C -27 -34 -15 -44 -10 -57 L 10 -57 C 15 -44 27 -34 22 -12 Z" />
      <rect x="-15" y="-63" width="30" height="8" rx="4" />
      <circle cx="0" cy="-77" r="17" />
    </g>
  );
}


export function QueenShape() {
  return (
    <g fill="currentColor">
      <rect x="-46" y="-14" width="92" height="14" rx="7" />
      <path d="M -36 -14 C -45 -52 -51 -72 -51 -86 H 51 C 51 -72 45 -52 36 -14 Z" />
      <rect x="-40" y="-94" width="80" height="10" rx="5" />
      <path d="M -40 -94 L -35 -126 L -21 -102 L -10 -136 L 0 -106 L 10 -136 L 21 -102 L 35 -126 L 40 -94 Z" />
    </g>
  );
}
