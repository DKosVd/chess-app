


export type PgnMarkupColor = 'green' | 'red' | 'yellow' | 'blue';


export interface PgnMarkupArrow {
  from: string;
  to: string;
  color: PgnMarkupColor;
}


export interface PgnMarkupSquare {
  square: string;
  color: PgnMarkupColor;
}


export interface PgnMarkup {
  arrows: readonly PgnMarkupArrow[];
  squares: readonly PgnMarkupSquare[];
}


const MARKUP_COLORS: Record<string, PgnMarkupColor> = {
  G: 'green',
  R: 'red',
  Y: 'yellow',
  B: 'blue',
};


const MARKUP_LETTERS: Record<PgnMarkupColor, string> = {
  green: 'G',
  red: 'R',
  yellow: 'Y',
  blue: 'B',
};


const SQUARE_RE = /^[a-h][1-8]$/;

const CAL_RE = /\[%cal\s+([^\]]*)\]/gi;
const CSL_RE = /\[%csl\s+([^\]]*)\]/gi;


function itemsOf(list: string): string[] {
  return list
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
}


function markupLists(text: string, blockRe: RegExp): string[] {
  const lists: string[] = [];
  for (const match of text.matchAll(blockRe)) lists.push(match[1] as string);
  return lists;
}


export function parsePgnMarkup(text: string): PgnMarkup | undefined {
  const arrows: PgnMarkupArrow[] = [];
  const squares: PgnMarkupSquare[] = [];

  for (const list of markupLists(text, CAL_RE)) {
    for (const item of itemsOf(list)) {
      
      const color = MARKUP_COLORS[item.charAt(0).toUpperCase()];
      const from = item.slice(1, 3);
      const to = item.slice(3, 5);
      if (color && SQUARE_RE.test(from) && SQUARE_RE.test(to)) {
        arrows.push({ from, to, color });
      }
    }
  }

  for (const list of markupLists(text, CSL_RE)) {
    for (const item of itemsOf(list)) {
      
      const color = MARKUP_COLORS[item.charAt(0).toUpperCase()];
      const square = item.slice(1, 3);
      if (color && SQUARE_RE.test(square)) squares.push({ square, color });
    }
  }

  if (arrows.length === 0 && squares.length === 0) return undefined;
  return { arrows, squares };
}


export function mergePgnMarkup(
  first: PgnMarkup | undefined,
  second: PgnMarkup | undefined,
): PgnMarkup | undefined {
  if (!first) return second;
  if (!second) return first;

  const arrows: PgnMarkupArrow[] = [...first.arrows];
  for (const arrow of second.arrows) {
    if (!arrows.some((known) => sameArrow(known, arrow))) arrows.push(arrow);
  }
  const squares: PgnMarkupSquare[] = [...first.squares];
  for (const square of second.squares) {
    if (!squares.some((known) => sameSquare(known, square))) squares.push(square);
  }

  return { arrows, squares };
}

function sameArrow(a: PgnMarkupArrow, b: PgnMarkupArrow): boolean {
  return a.from === b.from && a.to === b.to && a.color === b.color;
}

function sameSquare(a: PgnMarkupSquare, b: PgnMarkupSquare): boolean {
  return a.square === b.square && a.color === b.color;
}


export function formatPgnMarkup(markup: PgnMarkup): string {
  const parts: string[] = [];
  if (markup.arrows.length > 0) {
    const list = markup.arrows
      .map((arrow) => `${MARKUP_LETTERS[arrow.color]}${arrow.from}${arrow.to}`)
      .join(',');
    parts.push(`[%cal ${list}]`);
  }
  if (markup.squares.length > 0) {
    const list = markup.squares
      .map((square) => `${MARKUP_LETTERS[square.color]}${square.square}`)
      .join(',');
    parts.push(`[%csl ${list}]`);
  }
  return parts.join(' ');
}
