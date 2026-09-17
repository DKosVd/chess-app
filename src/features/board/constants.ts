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
  
  onLight: CSSProperties;
  
  onDark: CSSProperties;
} = {
  alpha: { ...NOTATION_BASE, bottom: 0, right: 3 },
  numeric: { ...NOTATION_BASE, top: 0, left: 3 },
  onLight: {
    color: BOARD_DARK_SQUARE,
    textShadow: `0 0 3px ${BOARD_LIGHT_SQUARE}, 0 0 3px ${BOARD_LIGHT_SQUARE}`,
  },
  onDark: {
    color: BOARD_LIGHT_SQUARE,
    textShadow: `0 0 3px ${BOARD_DARK_SQUARE}, 0 0 3px ${BOARD_DARK_SQUARE}`,
  },
};


export const HIGHLIGHT = {
  
  selected: 'rgba(79, 124, 255, 0.38)',
  
  target: 'rgba(15, 138, 95, 0.45)',
  
  dot: 'rgba(15, 138, 95, 0.55)',
  
  check: 'rgba(207, 59, 50, 0.85)',
} as const;


export const ARROW_COLORS = {
  
  primary: '#e0a24a',
  
  success: '#3ecf8e',
  
  danger: '#f2555a',
  
  info: '#7fa7dc',
  
  ink: '#eef2f6',
} as const;
