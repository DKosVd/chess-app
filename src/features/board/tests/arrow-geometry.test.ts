import { describe, expect, it } from 'vitest';
import {
  ARROW_OPACITY,
  ARROW_SHAFT_WIDTH,
  arrowShape,
  type ArrowOrientation,
} from '@/features/board/utils/arrow-geometry';




function center(square: string, orientation: ArrowOrientation): { x: number; y: number } {
  const file = square.charCodeAt(0) - 97;
  const rank = Number(square[1]) - 1;
  const x = orientation === 'white' ? file : 7 - file;
  const y = orientation === 'white' ? 7 - rank : rank;
  return { x: x + 0.5, y: y + 0.5 };
}


function shaftPoints(d: string): { x: number; y: number }[] {
  return [...d.matchAll(/(-?[\d.]+),(-?[\d.]+)/g)].map((match) => ({
    x: Number(match[1]),
    y: Number(match[2]),
  }));
}


function headPoints(points: string): { x: number; y: number }[] {
  return points.split(' ').map((pair) => {
    const [x, y] = pair.split(',').map(Number);
    return { x: x as number, y: y as number };
  });
}


function collinear(
  a: { x: number; y: number },
  b: { x: number; y: number },
  c: { x: number; y: number },
): number {
  return Math.abs((b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x));
}

const WHITE = 'white' as const;

describe('Стрелки доски: форма', () => {
  it('ход коня рисуется прямой, а не ломаной «Г»', () => {
    
    const shape = arrowShape('g1', 'f3', WHITE);
    if (!shape) throw new Error('Стрелка коня не построилась');

    
    const [tail, base] = shaftPoints(shape.shaft);
    const [tip] = headPoints(shape.head);
    const before = center('g1', WHITE);
    const after = center('f3', WHITE);

    
    
    
    
    expect(tail).toBeDefined();
    expect(base).toBeDefined();
    expect(tip).toBeDefined();
    expect(collinear(before, after, tail!)).toBeLessThan(5e-3);
    expect(collinear(before, after, base!)).toBeLessThan(5e-3);
    expect(collinear(before, after, tip!)).toBeLessThan(5e-3);
  });

  it('хвост начинается не в центре клетки, а кончик доходит до центра цели', () => {
    
    const shape = arrowShape('a1', 'a4', WHITE);
    if (!shape) throw new Error('Стрелка не построилась');

    
    const [tail, base] = shaftPoints(shape.shaft);
    const [tip] = headPoints(shape.head);
    const from = center('a1', WHITE);
    const to = center('a4', WHITE);

    
    
    expect(Math.hypot(tail!.x - from.x, tail!.y - from.y)).toBeCloseTo(10 / 64, 3);
    expect(Math.hypot(to.x - tip!.x, to.y - tip!.y)).toBeCloseTo(0, 3);
    
    expect(Math.hypot(tip!.x - base!.x, tip!.y - base!.y)).toBeCloseTo(32 / 64, 3);
  });

  it('наконечник — треугольник вокруг стебля: два угла на равном удалении', () => {
    
    const shape = arrowShape('e2', 'e4', WHITE);
    if (!shape) throw new Error('Стрелка не построилась');

    
    const [tip, left, right] = headPoints(shape.head);
    const [, base] = shaftPoints(shape.shaft);

    
    expect(Math.hypot(left!.x - base!.x, left!.y - base!.y)).toBeCloseTo(16 / 64, 3);
    expect(Math.hypot(right!.x - base!.x, right!.y - base!.y)).toBeCloseTo(16 / 64, 3);
    expect(Math.hypot(left!.x - right!.x, left!.y - right!.y)).toBeCloseTo(32 / 64, 3);
    
    expect(Math.hypot(tip!.x - left!.x, tip!.y - left!.y)).toBeGreaterThan(0);
  });

  it('короткая стрелка оставляет стебель, а голова держит пропорцию 1 : 1', () => {
    
    const shape = arrowShape('e4', 'e5', WHITE);
    if (!shape) throw new Error('Стрелка не построилась');

    
    const [tail, base] = shaftPoints(shape.shaft);
    const [tip, left, right] = headPoints(shape.head);
    const headLength = Math.hypot(tip!.x - base!.x, tip!.y - base!.y);
    const headWidth = Math.hypot(left!.x - right!.x, left!.y - right!.y);

    
    expect(Math.hypot(base!.x - tail!.x, base!.y - tail!.y)).toBeGreaterThan(0);
    expect(base!.y).toBeLessThan(tail!.y); 

    
    
    expect(headLength).toBeCloseTo(0.5, 3);
    expect(headWidth).toBeCloseTo(headLength, 3);
  });

  it('переворот доски зеркалит стрелку по обеим осям', () => {
    
    
    const white = arrowShape('a1', 'h1', WHITE);
    const black = arrowShape('a1', 'h1', 'black');
    if (!white || !black) throw new Error('Стрелка не построилась');

    
    const [whiteTail] = shaftPoints(white.shaft);
    const [blackTail] = shaftPoints(black.shaft);

    
    expect(whiteTail!.x).toBeLessThan(4);
    expect(blackTail!.x).toBeGreaterThan(4);
    expect(whiteTail!.y).toBeGreaterThan(4);
    expect(blackTail!.y).toBeLessThan(4);
    expect(blackTail!.x).toBeCloseTo(8 - whiteTail!.x, 3);
    expect(blackTail!.y).toBeCloseTo(8 - whiteTail!.y, 3);
  });

  it('толщина хвоста и вес стрелки — как в lichess', () => {
    expect(ARROW_SHAFT_WIDTH).toBeCloseTo(8 / 64, 5);
    
    
    expect(ARROW_OPACITY).toBeGreaterThan(0.6);
    expect(ARROW_OPACITY).toBeLessThan(0.8);
  });

  it('битое поле, пустое значение и стрелка в себя не рисуются', () => {
    expect(arrowShape('z9', 'e4', WHITE)).toBeNull();
    expect(arrowShape('', 'e4', WHITE)).toBeNull();
    expect(arrowShape('e4', 'e4', WHITE)).toBeNull();
  });
});
