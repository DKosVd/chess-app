import { describe, expect, it } from 'vitest';
import { squareFromPoint, type BoardBox } from '@/features/editor/utils/palette-drag';


const BOX: BoardBox = { left: 100, top: 50, width: 800, height: 800 };

describe('Клетка под точкой экрана', () => {
  it('читает углы и середину доски при белых снизу', () => {
    expect(squareFromPoint(BOX, 100, 50, 'white')).toBe('a8'); 
    expect(squareFromPoint(BOX, 899, 849, 'white')).toBe('h1'); 
    expect(squareFromPoint(BOX, 449, 549, 'white')).toBe('d4'); 
  });

  it('на перевёрнутой доске те же точки дают обратные клетки', () => {
    expect(squareFromPoint(BOX, 100, 50, 'black')).toBe('h1');
    expect(squareFromPoint(BOX, 899, 849, 'black')).toBe('a8');
  });

  it('точка вне доски — не клетка', () => {
    expect(squareFromPoint(BOX, 99, 50, 'white')).toBeNull();
    expect(squareFromPoint(BOX, 100, 49, 'white')).toBeNull();
    expect(squareFromPoint(BOX, 900, 50, 'white')).toBeNull();
    expect(squareFromPoint(BOX, 100, 850, 'white')).toBeNull();
  });
});
