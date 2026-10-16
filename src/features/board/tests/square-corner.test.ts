import { describe, expect, it } from 'vitest';
import { squareCornerStyle } from '@/features/board/utils/square-corner';


describe('Значок у фигуры: координаты клетки', () => {
  it('за белых считает столбец от a, строку — от восьмого ряда', () => {
    
    expect(squareCornerStyle('a8', 'white')).toEqual({ left: '12.5%', top: '0%' });
    
    expect(squareCornerStyle('e5', 'white')).toEqual({ left: '62.5%', top: '37.5%' });
    
    expect(squareCornerStyle('h1', 'white')).toEqual({ left: '100%', top: '87.5%' });
  });

  it('за чёрных зеркалит столбец и считает строку снизу', () => {
    
    
    expect(squareCornerStyle('a8', 'black')).toEqual({ left: '100%', top: '87.5%' });
    expect(squareCornerStyle('h1', 'black')).toEqual({ left: '12.5%', top: '0%' });
    
    
    expect(squareCornerStyle('e5', 'black')).toEqual({ left: '50%', top: '50%' });
  });

  it('на мусорной клетке не ставит значок вовсе', () => {
    
    
    expect(squareCornerStyle('', 'white')).toBeNull();
    expect(squareCornerStyle('e9', 'white')).toBeNull();
    expect(squareCornerStyle('i4', 'white')).toBeNull();
    expect(squareCornerStyle('e5x', 'white')).toBeNull();
  });
});
