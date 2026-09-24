import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { BOARD_PIECE_SET_NUMBER } from '@/api/profile';
import { STR } from '@/ui/strings';
import { MINIMAL_PIECES } from './piece-sets/minimal';
import { PIECE_SET_ORDER, pieceRenderersOf } from './piece-sets';




const PIECE_KEYS = [
  'wP',
  'wR',
  'wN',
  'wB',
  'wQ',
  'wK',
  'bP',
  'bR',
  'bN',
  'bB',
  'bQ',
  'bK',
] as const;

describe('Наборы фигур: состав', () => {
  it('каждому набору есть либо графика, либо библиотечные фигуры', () => {
    for (const id of PIECE_SET_ORDER) {
      const renderers = pieceRenderersOf(id);
      if (id === 'classic') {
        
        expect(renderers).toBeUndefined();
        continue;
      }
      expect(Object.keys(renderers ?? {}).sort()).toEqual([...PIECE_KEYS].sort());
    }
  });

  it('в наборе ровно двенадцать фигур: 6 литер × 2 стороны', () => {
    
    expect(Object.keys(MINIMAL_PIECES).sort()).toEqual([...PIECE_KEYS].sort());
  });

  it('состав списка интерфейса, номеров контракта и графики совпадает', () => {
    
    
    const expected = Object.keys(BOARD_PIECE_SET_NUMBER).sort();
    expect([...PIECE_SET_ORDER].sort()).toEqual(expected);
    expect(Object.keys(STR.settings.pieces).sort()).toEqual(expected);
  });
});

describe('Набор «Минимал»: отрисовка', () => {
  it('каждая фигура — свой svg с меткой набора', () => {
    
    render(
      <>
        {PIECE_KEYS.map((key) => (
          <div key={key} data-testid={key}>
            {MINIMAL_PIECES[key]?.()}
          </div>
        ))}
      </>,
    );

    
    for (const key of PIECE_KEYS) {
      expect(screen.getByTestId(key).querySelector('svg[data-piece-set="minimal"]')).not.toBeNull();
    }
  });

  it('фигуры скрыты от скринридера: имя клетки читает кнопка доски', () => {
    
    render(<>{MINIMAL_PIECES.wK?.()}</>);

    
    const svg = document.querySelector('svg[data-piece-set="minimal"]');
    expect(svg).not.toBeNull();
    expect(svg).toHaveAttribute('aria-hidden', 'true');
  });

  it('белые и чёрные фигуры различаются заливкой, а не только контуром', () => {
    
    render(
      <>
        {PIECE_KEYS.map((key) => (
          <div key={key} data-testid={`piece-${key}`}>
            {MINIMAL_PIECES[key]?.()}
          </div>
        ))}
      </>,
    );
    const fillOf = (key: string): string | null =>
      document.querySelector(`[data-testid="piece-${key}"] g`)?.getAttribute('fill') ?? null;

    
    
    for (const type of ['P', 'R', 'N', 'B', 'Q', 'K']) {
      expect(fillOf(`w${type}`), `фигура ${type}`).toMatch(/^#[0-9a-f]{6}$/);
      expect(fillOf(`b${type}`), `фигура ${type}`).not.toBe(fillOf(`w${type}`));
    }
  });
});
