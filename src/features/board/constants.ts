import type { CSSProperties } from 'react';




export const BOARD_LIGHT_SQUARE = '#e3e7ec';

export const BOARD_DARK_SQUARE = '#7b8794';


const NOTATION_BASE: CSSProperties = {
  fontSize: '11px',
  fontWeight: 600,
  lineHeight: 1,
  userSelect: 'none',
  zIndex: 1,
};


export const NOTATION: {
  
  alpha: CSSProperties;
  
  numeric: CSSProperties;
} = {
  alpha: { ...NOTATION_BASE, bottom: 0, right: 3 },
  numeric: { ...NOTATION_BASE, top: 0, left: 3 },
};


export function notationStylesOf(cells: { light: string; dark: string }): {
  
  onLight: CSSProperties;
  
  onDark: CSSProperties;
} {
  const halo = (color: string): string => `0 0 3px ${color}, 0 0 3px ${color}`;
  return {
    onLight: { color: cells.dark, textShadow: halo(cells.light) },
    onDark: { color: cells.light, textShadow: halo(cells.dark) },
  };
}


export const HIGHLIGHT = {
  
  check: 'rgba(207, 59, 50, 0.55)',
} as const;


export const DROP_SQUARE_STYLE: CSSProperties = { backgroundColor: 'var(--board-active-soft)' };


export const DRAGGING_PIECE_STYLE: CSSProperties = { transform: 'none' };


export const BOARD_ANIMATION_MS = 220;


export const BOARD_STYLE: CSSProperties = { overflow: 'visible' };


export const MOVE_MARK_MS = 3000;


export const WRONG_REVERT_MS = 900;


export const CAPTURE_FADE_OPACITY = 0.28;


export const HINT = {
  
  piece: 'rgba(245, 158, 11, 0.5)',
  
  moveFrom: 'rgba(127, 167, 220, 0.5)',
  
  moveTo: 'rgba(83, 179, 131, 0.6)',
} as const;


export const ARROW_COLORS = {
  
  primary: '#e0a24a',
  
  success: '#3ecf8e',
  
  danger: '#f2555a',
  
  info: '#7fa7dc',
  
  ink: '#eef2f6',
} as const;


export type ArrowRole = keyof typeof ARROW_COLORS;
