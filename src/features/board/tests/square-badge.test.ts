import { describe, expect, it } from 'vitest';
import { squareBadgeStyle, squareCornerStyle } from '@/features/board/utils/square-corner';


describe('значок у фигуры: положение на доске', () => {
  it('у внутренней клетки стоит серединой на правом верхнем углу', () => {
    expect(squareBadgeStyle('e5', 'white')).toMatchObject({
      left: '62.5%',
      top: '37.5%',
      transform: 'translate(-50%, -50%)',
    });
  });

  it('на верхнем ряду опускается в клетку, а не поднимается над доской', () => {
    expect(squareBadgeStyle('e8', 'white')?.transform).toBe('translate(-50%, 0%)');
  });

  it('в правом столбце целиком остаётся на доске', () => {
    expect(squareBadgeStyle('h4', 'white')?.transform).toBe('translate(-100%, -50%)');
  });

  it('в правом верхнем углу уходит внутрь по обеим осям', () => {
    expect(squareBadgeStyle('h8', 'white')?.transform).toBe('translate(-100%, 0%)');
  });

  it('за чёрных кромка зеркалится вместе с доской', () => {
    
    expect(squareBadgeStyle('a1', 'black')?.transform).toBe('translate(-100%, 0%)');
    expect(squareBadgeStyle('h1', 'black')?.transform).toBe('translate(-50%, 0%)');
  });

  it('координаты угла клетки не изменились', () => {
    expect(squareCornerStyle('e5', 'white')).toMatchObject({ left: '62.5%', top: '37.5%' });
  });

  it('на битой клетке положения нет', () => {
    expect(squareBadgeStyle('e5x', 'white')).toBeNull();
    expect(squareBadgeStyle('i4', 'white')).toBeNull();
    expect(squareBadgeStyle('e9', 'white')).toBeNull();
  });
});
