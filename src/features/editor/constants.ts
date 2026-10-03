import type { CastlingFlag, PieceCode, SetupSide } from '@/lib/board-setup';
import type { PositionFlawId } from '@/lib/position-check';
import { STR } from '@/ui/strings';




export type EditorTool = { kind: 'hand' } | { kind: 'trash' } | { kind: 'piece'; piece: PieceCode };


export const HAND_TOOL: EditorTool = { kind: 'hand' };


export const TRASH_TOOL: EditorTool = { kind: 'trash' };


export function sameTool(a: EditorTool, b: EditorTool): boolean {
  if (a.kind !== b.kind) return false;
  if (a.kind === 'piece' && b.kind === 'piece') return a.piece === b.piece;
  return true;
}


export const PALETTE_LETTERS = ['r', 'n', 'b', 'q', 'k', 'p'] as const;


export type PieceLetter = (typeof PALETTE_LETTERS)[number];


export const PIECE_CODES_BY_SIDE: Record<SetupSide, Record<PieceLetter, PieceCode>> = {
  w: { r: 'R', n: 'N', b: 'B', q: 'Q', k: 'K', p: 'P' },
  b: { r: 'r', n: 'n', b: 'b', q: 'q', k: 'k', p: 'p' },
};


const PIECE_GENDER: Record<PieceLetter, 'f' | 'm'> = {
  r: 'f',
  n: 'm',
  b: 'm',
  q: 'm',
  k: 'm',
  p: 'f',
};


export function palettePieceAria(letter: PieceLetter, side: SetupSide): string {
  const feminine = PIECE_GENDER[letter] === 'f';
  const white = side === 'w';
  const adjective = white
    ? feminine
      ? STR.editor.placeWhiteFem
      : STR.editor.placeWhiteMasc
    : feminine
      ? STR.editor.placeBlackFem
      : STR.editor.placeBlackMasc;
  return `${adjective} ${STR.gameReview.pieceAcc[letter]}`;
}


export function paletteAria(side: SetupSide): string {
  return side === 'w' ? STR.editor.paletteWhite : STR.editor.paletteBlack;
}


export function pieceRendererKey(letter: PieceLetter, side: SetupSide): string {
  return `${side}${letter.toUpperCase()}`;
}


export function flawText(flaw: PositionFlawId): string {
  return STR.editor.flaws[flaw];
}


export const KEYBOARD_HINT_ID = 'editor-keyboard-hint';


export const CASTLING_ROWS: readonly { flag: CastlingFlag; label: string }[] = [
  { flag: 'K', label: STR.editor.castlingWhiteShort },
  { flag: 'Q', label: STR.editor.castlingWhiteLong },
  { flag: 'k', label: STR.editor.castlingBlackShort },
  { flag: 'q', label: STR.editor.castlingBlackLong },
];
