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
import { BlackBishopSketch } from './sketch/black-bishop';
import { BlackKingSketch } from './sketch/black-king';
import { BlackKnightSketch } from './sketch/black-knight';
import { BlackPawnSketch } from './sketch/black-pawn';
import { BlackQueenSketch } from './sketch/black-queen';
import { BlackRookSketch } from './sketch/black-rook';
import { WhiteBishopSketch } from './sketch/white-bishop';
import { WhiteKingSketch } from './sketch/white-king';
import { WhiteKnightSketch } from './sketch/white-knight';
import { WhitePawnSketch } from './sketch/white-pawn';
import { WhiteQueenSketch } from './sketch/white-queen';
import { WhiteRookSketch } from './sketch/white-rook';




export const SVG_SET_IDS = ['default', 'sketch'] as const;


export const SKETCH_PIECE_SCALE = 0.8;


export const SKETCH_PIECE_LIFT = 120;


const SET_SCALE: Record<PieceSetId, number> = { default: 1, sketch: SKETCH_PIECE_SCALE };


const SET_LIFT: Record<PieceSetId, number> = { default: 0, sketch: SKETCH_PIECE_LIFT };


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
  sketch: {
    wP: WhitePawnSketch,
    wR: WhiteRookSketch,
    wN: WhiteKnightSketch,
    wB: WhiteBishopSketch,
    wQ: WhiteQueenSketch,
    wK: WhiteKingSketch,
    bP: BlackPawnSketch,
    bR: BlackRookSketch,
    bN: BlackKnightSketch,
    bB: BlackBishopSketch,
    bQ: BlackQueenSketch,
    bK: BlackKingSketch,
  },
};


export function svgPieces(setId: SvgSetId): Record<string, () => JSX.Element> {
  const figures = PIECE_FIGURES[setId];
  const shrink = SET_SCALE[setId];
  const lift = SET_LIFT[setId];
  const pieces: Record<string, () => JSX.Element> = {};
  for (const [key, Figure] of Object.entries(figures)) {
    pieces[key] = () => (
      <PieceSvg setId={setId} piece={key}>
        
        {shrink === 1 && lift === 0 ? (
          <Figure />
        ) : (
          <g transform={`translate(500 ${1000 - lift}) scale(${shrink}) translate(-500 -1000)`}>
            <Figure />
          </g>
        )}
      </PieceSvg>
    );
  }
  return pieces;
}


export const SVG_PIECES: Record<SvgSetId, Record<string, () => JSX.Element>> = {
  default: svgPieces('default'),
  sketch: svgPieces('sketch'),
};
