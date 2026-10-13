import type { CSSProperties, JSX, ReactNode } from 'react';
import type { PieceSetId } from '@/api/profile';




const VIEW_BOX = '0 0 45 45';


const PIECE_COLORS = {
  white: { fill: '#f7f6f3', stroke: '#15171b' },
  black: { fill: '#191b1f', stroke: '#e8e6e0' },
} as const;


export type PieceColor = keyof typeof PIECE_COLORS;


const STROKE = 1.6;


const BASE = { x: 10.5, y: 31.5, width: 24, height: 7.5, rx: 2.6 };


export function shapeProps(color: PieceColor): JSX.IntrinsicElements['g'] {
  return {
    fill: PIECE_COLORS[color].fill,
    stroke: PIECE_COLORS[color].stroke,
    strokeWidth: STROKE,
    strokeLinejoin: 'round',
    strokeLinecap: 'round',
  };
}


export function inkOf(color: PieceColor): string {
  return PIECE_COLORS[color].stroke;
}


export function Base(): JSX.Element {
  return <rect {...BASE} />;
}


export function PieceSvg({
  setId,
  children,
  svgStyle,
}: {
  setId: PieceSetId;
  children: ReactNode;
  svgStyle?: CSSProperties;
}): JSX.Element {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox={VIEW_BOX}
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
