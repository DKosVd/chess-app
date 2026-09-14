import type { CSSProperties } from 'react';




export const BOARD_LIGHT_SQUARE = '#dde3ea';

export const BOARD_DARK_SQUARE = '#3a4452';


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
  
  selected: 'rgba(127, 167, 220, 0.9)',
  
  target: 'rgba(83, 179, 131, 0.45)',
  
  dot: 'rgba(83, 179, 131, 0.55)',
  
  check: 'rgba(224, 96, 90, 0.85)',
} as const;


export const ARROW_COLORS = {
  
  primary: '#d9a441',
  
  success: '#53b383',
  
  danger: '#e0605a',
  
  info: '#7fa7dc',
  
  ink: '#eef2f6',
} as const;
