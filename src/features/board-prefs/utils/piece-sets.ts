import type { CSSProperties, JSX } from 'react';
import type { PieceSetId } from '@/api/profile';
import { SVG_PIECES } from '@/features/board-prefs/components/piece-sets/svg-files';




export type PieceRenderers = Record<
  string,
  (props?: { fill?: string; square?: string; svgStyle?: CSSProperties }) => JSX.Element
>;


export const PIECE_SET_ORDER: readonly PieceSetId[] = [
  'base',
  'classic',
  'flat',
  'gradient',
  'transparent',
  'wood',
];


const PIECE_RENDERERS: Record<PieceSetId, PieceRenderers> = {
  base: SVG_PIECES.base,
  classic: SVG_PIECES.classic,
  flat: SVG_PIECES.flat,
  gradient: SVG_PIECES.gradient,
  transparent: SVG_PIECES.transparent,
  wood: SVG_PIECES.wood,
};


export function pieceRenderersOf(setId: PieceSetId): PieceRenderers {
  return PIECE_RENDERERS[setId];
}


export function piecePreviewOf(setId: PieceSetId): PieceRenderers {
  return PIECE_RENDERERS[setId];
}
