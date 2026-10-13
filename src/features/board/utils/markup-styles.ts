import type { CSSProperties } from 'react';
import type { PgnMarkup, PgnMarkupColor } from '@/lib/pgn-markup';
import type { BoardArrow } from '@/features/board/components/interactive-board';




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
