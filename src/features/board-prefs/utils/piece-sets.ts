import type { CSSProperties, JSX } from 'react';
import { defaultPieces } from 'react-chessboard';
import type { PieceSetId } from '@/api/profile';
import { FUNNY_PIECES } from '@/features/board-prefs/components/piece-sets/funny';
import { MINIMAL_PIECES } from '@/features/board-prefs/components/piece-sets/minimal';
import { volumePieces } from '@/features/board-prefs/components/piece-sets/volume';




export type PieceRenderers = Record<
  string,
  (props?: { fill?: string; square?: string; svgStyle?: CSSProperties }) => JSX.Element
>;


export const PIECE_SET_ORDER: readonly PieceSetId[] = [
  'classic',
  'minimal',
  'funny',
  'volume-classic',
  'volume-marble',
  'volume-neon',
  'volume-wood',
];


const PIECE_RENDERERS: Record<PieceSetId, PieceRenderers | undefined> = {
  classic: undefined,
  minimal: MINIMAL_PIECES,
  funny: FUNNY_PIECES,
  'volume-classic': volumePieces('classic'),
  'volume-marble': volumePieces('marble'),
  'volume-neon': volumePieces('neon'),
  'volume-wood': volumePieces('wood'),
};


export function pieceRenderersOf(setId: PieceSetId): PieceRenderers | undefined {
  return PIECE_RENDERERS[setId];
}


export function piecePreviewOf(setId: PieceSetId): PieceRenderers {
  return PIECE_RENDERERS[setId] ?? defaultPieces;
}
