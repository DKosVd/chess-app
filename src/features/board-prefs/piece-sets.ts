import type { CSSProperties, JSX } from 'react';
import type { PieceSetId } from '@/api/profile';
import { MINIMAL_PIECES } from './piece-sets/minimal';




export type PieceRenderers = Record<
  string,
  (props?: { fill?: string; square?: string; svgStyle?: CSSProperties }) => JSX.Element
>;


export const PIECE_SET_ORDER: readonly PieceSetId[] = ['classic', 'minimal'];


const PIECE_RENDERERS: Record<PieceSetId, PieceRenderers | undefined> = {
  classic: undefined,
  minimal: MINIMAL_PIECES,
};


export function pieceRenderersOf(setId: PieceSetId): PieceRenderers | undefined {
  return PIECE_RENDERERS[setId];
}
