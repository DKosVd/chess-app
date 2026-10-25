import type { CSSProperties, JSX, ReactNode } from 'react';
import type { PieceSetId } from '@/api/profile';
import { BlackBishop } from './figures/black-bishop';
import { BlackKing } from './figures/black-king';
import { BlackKnight } from './figures/black-knight';
import { BlackPawn } from './figures/black-pawn';
import { BlackQueen } from './figures/black-queen';
import { BlackRook } from './figures/black-rook';
import { WhiteBishop } from './figures/white-bishop';
import { WhiteKing } from './figures/white-king';
import { WhiteKnight } from './figures/white-knight';
import { WhitePawn } from './figures/white-pawn';
import { WhiteQueen } from './figures/white-queen';
import { WhiteRook } from './figures/white-rook';




export const SVG_SET_IDS = ['default'] as const;


export type SvgSetId = (typeof SVG_SET_IDS)[number];


type PieceKind = 'P' | 'R' | 'N' | 'B' | 'Q' | 'K';


type PieceColor = 'w' | 'b';


function PieceSvg({
  setId,
  piece,
  svgStyle,
  children,
}: {
  setId: PieceSetId;
  
  piece: string;
  svgStyle?: CSSProperties;
  children: ReactNode;
}): JSX.Element {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 1000 1000"
      width="100%"
      height="100%"
      style={svgStyle}
      data-piece-set={setId}
      data-figure={piece}
      aria-hidden="true"
      focusable="false"
    >
      {children}
    </svg>
  );
}


const PIECE_FIGURES: Record<PieceSetId, Record<`${PieceColor}${PieceKind}`, () => JSX.Element>> = {
  default: {
    wP: WhitePawn,
    wR: WhiteRook,
    wN: WhiteKnight,
    wB: WhiteBishop,
    wQ: WhiteQueen,
    wK: WhiteKing,
    bP: BlackPawn,
    bR: BlackRook,
    bN: BlackKnight,
    bB: BlackBishop,
    bQ: BlackQueen,
    bK: BlackKing,
  },
};


export function svgPieces(setId: SvgSetId): Record<string, () => JSX.Element> {
  const figures = PIECE_FIGURES[setId];
  const pieces: Record<string, () => JSX.Element> = {};
  for (const [key, Figure] of Object.entries(figures)) {
    pieces[key] = () => (
      <PieceSvg setId={setId} piece={key}>
        <Figure />
      </PieceSvg>
    );
  }
  return pieces;
}


export const SVG_PIECES: Record<SvgSetId, Record<string, () => JSX.Element>> = {
  default: svgPieces('default'),
};
