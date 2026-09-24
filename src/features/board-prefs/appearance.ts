import { BOARD_DARK_SQUARE, BOARD_LIGHT_SQUARE } from '@/features/board/constants';
import {
  DEFAULT_BOARD_APPEARANCE,
  type AccentId,
  type BoardAppearance,
  type CellPaletteId,
  type PieceSetId,
  type PieceSizeId,
  type ShadowId,
} from '@/api/profile';
import { pieceRenderersOf, type PieceRenderers } from './piece-sets';



export type { AccentId, BoardAppearance, CellPaletteId, PieceSetId, PieceSizeId, ShadowId };


export const CELL_PALETTES: Record<CellPaletteId, { light: string; dark: string }> = {
  
  slate: { light: BOARD_LIGHT_SQUARE, dark: BOARD_DARK_SQUARE },
  
  brown: { light: '#f0d9b5', dark: '#b58863' },
  
  
  wood: { light: '#f4dfb8', dark: '#b1793f' },
  
  wood4: { light: '#d8b183', dark: '#7a5230' },
  
  green: { light: '#ebecd0', dark: '#739552' },
  
  blue: { light: '#dee3e6', dark: '#8ca2ad' },
  
  
  grey: { light: '#ffffff', dark: '#c4c4c4' },
  
  marble: { light: '#e9e8e3', dark: '#8d9c8c' },
  
  contrast: { light: '#eef1f5', dark: '#2f3a46' },
  
  night: { light: '#8fa1b6', dark: '#3d5570' },
};


export const ACCENTS: Record<AccentId, string> = {
  blue: '79, 124, 255',
  green: '15, 158, 106',
  amber: '224, 162, 74',
  violet: '167, 108, 240',
  rose: '240, 90, 130',
};


export const PIECE_SHADOWS: Record<ShadowId, string> = {
  none: 'none',
  soft: 'drop-shadow(0 1px 1px rgba(0, 0, 0, 0.45))',
  strong: 'drop-shadow(0 2px 3px rgba(0, 0, 0, 0.65))',
};


export const PIECE_SIZES: Record<PieceSizeId, number> = {
  s: 0.86,
  m: 1,
  l: 1.12,
};


export const CELL_ORDER: readonly CellPaletteId[] = [
  'brown',
  'wood',
  'wood4',
  'green',
  'blue',
  'slate',
  'marble',
  'grey',
  'contrast',
  'night',
];
export const ACCENT_ORDER: readonly AccentId[] = ['blue', 'green', 'amber', 'violet', 'rose'];
export const SHADOW_ORDER: readonly ShadowId[] = ['none', 'soft', 'strong'];
export const SIZE_ORDER: readonly PieceSizeId[] = ['s', 'm', 'l'];


export interface BoardLook {
  light: string;
  dark: string;
  
  active: string;
  
  activeSoft: string;
  
  dot: string;
  
  shadow: string;
  
  size: number;
  
  pieces?: PieceRenderers;
}


export function boardLookOf(
  appearance: BoardAppearance,
  pieceSet: PieceSetId = 'classic',
): BoardLook {
  const cells = CELL_PALETTES[appearance.themeId];
  const active = ACCENTS[appearance.active];
  const dots = ACCENTS[appearance.dots];
  const pieces = pieceRenderersOf(pieceSet);
  return {
    light: cells.light,
    dark: cells.dark,
    active: `rgba(${active}, 0.45)`,
    activeSoft: `rgba(${active}, 0.3)`,
    dot: `rgba(${dots}, 0.7)`,
    shadow: PIECE_SHADOWS[appearance.shadow],
    size: PIECE_SIZES[appearance.size],
    
    ...(pieces ? { pieces } : {}),
  };
}


export function sameAppearance(a: BoardAppearance, b: BoardAppearance): boolean {
  return (
    a.themeId === b.themeId &&
    a.active === b.active &&
    a.dots === b.dots &&
    a.shadow === b.shadow &&
    a.size === b.size
  );
}


export const DEFAULT_BOARD_LOOK: BoardLook = boardLookOf(DEFAULT_BOARD_APPEARANCE);


export function boardLookVars(look: BoardLook): Record<string, string> {
  return {
    '--board-active': look.active,
    '--board-active-soft': look.activeSoft,
    '--board-dot': look.dot,
    '--board-piece-shadow': look.shadow,
    '--board-piece-scale': String(look.size),
  };
}
