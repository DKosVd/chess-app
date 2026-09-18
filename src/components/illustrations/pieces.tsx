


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
      <rect x="-44" y="-104" width="88" height="18" rx="4" />
      <path d="M -44 -102 L -34 -134 L -20 -102 Z" />
      <path d="M -20 -102 L 0 -144 L 20 -102 Z" />
      <path d="M 20 -102 L 34 -134 L 44 -102 Z" />
      <circle cx="-34" cy="-138" r="6" />
      <circle cx="0" cy="-148" r="6" />
      <circle cx="34" cy="-138" r="6" />
    </g>
  );
}
