import type { CSSProperties, JSX, ReactNode } from 'react';
import type { PieceSetId } from '@/api/profile';




export const SVG_SET_IDS = ['base', 'classic', 'flat', 'gradient', 'transparent', 'wood'] as const;


export type SvgSetId = (typeof SVG_SET_IDS)[number];


export const PIECES_BASE = '/pieces';


type PieceKind = 'P' | 'R' | 'N' | 'B' | 'Q' | 'K';


type PieceColor = 'white' | 'black';


const FILE_NAME: Record<PieceKind, string> = {
  P: 'pawn',
  R: 'rook',
  N: 'knight',
  B: 'bishop',
  Q: 'queen',
  K: 'king',
};


const KINDS: readonly PieceKind[] = ['P', 'R', 'N', 'B', 'Q', 'K'];
const COLORS: readonly PieceColor[] = ['white', 'black'];


function PieceSvg({
  setId,
  svgStyle,
  children,
}: {
  setId: PieceSetId;
  svgStyle?: CSSProperties;
  children: ReactNode;
}): JSX.Element {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 45 45"
      width="100%"
      height="100%"
      style={svgStyle}
      data-piece-set={setId}
      aria-hidden="true"
      focusable="false"
    >
      {children}
    </svg>
  );
}


function SvgPiece({
  setId,
  color,
  kind,
}: {
  setId: SvgSetId;
  color: PieceColor;
  kind: PieceKind;
}): JSX.Element {
  
  return (
    <PieceSvg setId={setId}>
      <image
        href={`${PIECES_BASE}/${setId}/${color}-${FILE_NAME[kind]}.svg`}
        x={0}
        y={0}
        width={45}
        height={45}
        
        aria-hidden="true"
      />
    </PieceSvg>
  );
}


export function svgPieces(setId: SvgSetId): Record<string, () => JSX.Element> {
  const pieces: Record<string, () => JSX.Element> = {};
  for (const color of COLORS) {
    for (const kind of KINDS) {
      pieces[`${color[0]}${kind}`] = () => <SvgPiece setId={setId} color={color} kind={kind} />;
    }
  }
  return pieces;
}


export const SVG_PIECES: Record<SvgSetId, Record<string, () => JSX.Element>> = {
  base: svgPieces('base'),
  classic: svgPieces('classic'),
  flat: svgPieces('flat'),
  gradient: svgPieces('gradient'),
  transparent: svgPieces('transparent'),
  wood: svgPieces('wood'),
};
