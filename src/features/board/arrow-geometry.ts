


export type ArrowOrientation = 'white' | 'black';


const TAIL_OFFSET = 10 / 64;
const TIP_GAP = 10 / 64;

const SHAFT_WIDTH = 10 / 64;
const HEAD_LENGTH = 40 / 64;


export const ARROW_SHAFT_WIDTH = SHAFT_WIDTH;


export const ARROW_OPACITY = 0.7;


const SQUARE_RE = /^[a-h][1-8]$/;

export interface ArrowShape {
  
  shaft: string;
  
  head: string;
}


function centerOf(square: string, orientation: ArrowOrientation): { x: number; y: number } | null {
  if (!SQUARE_RE.test(square)) return null;
  const file = square.charCodeAt(0) - 97; 
  const rank = Number(square[1]) - 1; 
  
  
  const x = orientation === 'white' ? file : 7 - file;
  const y = orientation === 'white' ? 7 - rank : rank;
  return { x: x + 0.5, y: y + 0.5 };
}


function round(value: number): number {
  return Math.round(value * 1000) / 1000;
}


export function arrowShape(
  from: string,
  to: string,
  orientation: ArrowOrientation,
): ArrowShape | null {
  const start = centerOf(from, orientation);
  const end = centerOf(to, orientation);
  if (!start || !end || from === to) return null;

  const dx = end.x - start.x;
  const dy = end.y - start.y;
  const length = Math.hypot(dx, dy);
  const ux = dx / length;
  const uy = dy / length;
  
  const nx = -uy;
  const ny = ux;

  const tail = { x: start.x + ux * TAIL_OFFSET, y: start.y + uy * TAIL_OFFSET };
  const tip = { x: end.x - ux * TIP_GAP, y: end.y - uy * TIP_GAP };
  const headLength = Math.min(HEAD_LENGTH, length * 0.5);
  
  
  const headHalfWidth = headLength / 2;
  const base = { x: tip.x - ux * headLength, y: tip.y - uy * headLength };

  const shaft = `M${round(tail.x)},${round(tail.y)} L${round(base.x)},${round(base.y)}`;
  const head = [
    tip,
    { x: base.x + nx * headHalfWidth, y: base.y + ny * headHalfWidth },
    { x: base.x - nx * headHalfWidth, y: base.y - ny * headHalfWidth },
  ]
    .map((point) => `${round(point.x)},${round(point.y)}`)
    .join(' ');

  return { shaft, head };
}
