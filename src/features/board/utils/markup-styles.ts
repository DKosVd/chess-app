import type { CSSProperties } from 'react';
import type { PgnMarkup, PgnMarkupArrow, PgnMarkupColor, PgnMarkupSquare } from '@/lib/pgn-markup';
import type { BoardArrow } from '@/features/board/components/interactive-board';
import type { DrawnArrow } from '@/features/board/utils/board-arrows';
import type { BoardMarkRole, BoardMarks } from '@/features/board/utils/board-marks';




const MARKUP_HEX: Record<PgnMarkupColor, string> = {
  green: '#15781b',
  red: '#882020',
  yellow: '#e68f00',
  blue: '#003088',
};


const MARKUP_ALPHA = 'b3';


const CIRCLE_RADIUS = '26%';


function withAlpha(hex: string): string {
  return `${hex}${MARKUP_ALPHA}`;
}


export function markupArrows(markup: PgnMarkup | undefined): BoardArrow[] {
  if (!markup) return [];
  
  
  return markup.arrows.map((arrow) => ({
    startSquare: arrow.from,
    endSquare: arrow.to,
    color: MARKUP_HEX[arrow.color],
  }));
}


export function markupSquareStyles(markup: PgnMarkup | undefined): Record<string, CSSProperties> {
  const styles: Record<string, CSSProperties> = {};
  for (const square of markup?.squares ?? []) {
    if (styles[square.square]) continue;
    styles[square.square] = {
      backgroundImage: `radial-gradient(circle, ${withAlpha(MARKUP_HEX[square.color])} ${CIRCLE_RADIUS}, transparent ${CIRCLE_RADIUS})`,
    };
  }
  return styles;
}


const COLOR_OF_ROLE: Record<BoardMarkRole, PgnMarkupColor> = {
  success: 'green',
  primary: 'yellow',
  danger: 'red',
  info: 'blue',
};

const ROLE_OF_COLOR: Record<PgnMarkupColor, BoardMarkRole> = {
  green: 'success',
  yellow: 'primary',
  red: 'danger',
  blue: 'info',
};


export function markupDrawnArrows(markup: PgnMarkup | undefined): DrawnArrow[] {
  return (markup?.arrows ?? []).map((arrow) => ({
    from: arrow.from,
    to: arrow.to,
    role: ROLE_OF_COLOR[arrow.color],
  }));
}


export function markupMarks(markup: PgnMarkup | undefined): BoardMarks {
  const marks: Record<string, BoardMarkRole> = {};
  for (const square of markup?.squares ?? []) {
    marks[square.square] ??= ROLE_OF_COLOR[square.color];
  }
  return marks;
}


export function markupOfDrawn(
  arrows: readonly DrawnArrow[],
  marks: BoardMarks,
): PgnMarkup | undefined {
  const pgnArrows: PgnMarkupArrow[] = [];
  for (const arrow of arrows) {
    
    if (arrow.role === 'ink') continue;
    pgnArrows.push({ from: arrow.from, to: arrow.to, color: COLOR_OF_ROLE[arrow.role] });
  }
  const pgnSquares: PgnMarkupSquare[] = Object.entries(marks).map(([square, role]) => ({
    square,
    color: COLOR_OF_ROLE[role],
  }));
  if (pgnArrows.length === 0 && pgnSquares.length === 0) return undefined;
  return { arrows: pgnArrows, squares: pgnSquares };
}
