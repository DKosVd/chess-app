import type { CSSProperties, JSX } from 'react';
import type { PieceSetId } from '@/api/profile';
import { SVG_PIECES } from '@/features/board-prefs/components/piece-sets/svg-files';




export type PieceRenderers = Record<
  string,
  (props?: { fill?: string; square?: string; svgStyle?: CSSProperties }) => JSX.Element
>;


export const PIECE_SET_ORDER: readonly PieceSetId[] = ['default', 'sketch'];


const PIECE_RENDERERS: Record<PieceSetId, PieceRenderers> = {
  default: SVG_PIECES.default,
  sketch: SVG_PIECES.sketch,
};


export function pieceRenderersOf(setId: PieceSetId): PieceRenderers {
  return PIECE_RENDERERS[setId];
}


export function piecePreviewOf(setId: PieceSetId): PieceRenderers {
  return PIECE_RENDERERS[setId];
}
