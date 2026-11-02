import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { BOARD_PIECE_SET_NUMBER, type PieceSetId } from '@/api/profile';
import {
  SKETCH_PIECE_LIFT,
  SKETCH_PIECE_SCALE,
  SVG_PIECES,
  SVG_SET_IDS,
} from '@/features/board-prefs/components/piece-sets/svg-files';
import {
  PIECE_SET_ORDER,
  piecePreviewOf,
  pieceRenderersOf,
  type PieceRenderers,
} from '@/features/board-prefs/utils/piece-sets';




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


const FILE_CODES = ['p', 'r', 'n', 'b', 'q', 'k'] as const;


function pieceFile(relative: string): string {
  return resolve(process.cwd(), 'public/pieces', relative);
}


function renderSet(id: PieceSetId, pieces: PieceRenderers) {
  return render(
    <>
      {PIECE_KEYS.map((key) => (
        <div key={key} data-testid={`${id}-${key}`}>
          {pieces[key]?.()}
        </div>
      ))}
    </>,
  );
}

describe('Наборы фигур: состав', () => {
  it('каждому набору есть графика на все 12 фигур', () => {
    for (const id of PIECE_SET_ORDER) {
      expect(Object.keys(pieceRenderersOf(id)).sort(), id).toEqual([...PIECE_KEYS].sort());
    }
  });

  it('состав списка интерфейса и номеров контракта совпадает', () => {
    
    const expected = Object.keys(BOARD_PIECE_SET_NUMBER).sort();
    expect([...PIECE_SET_ORDER].sort()).toEqual(expected);
  });

  it('наборов два — `default` и `sketch`, оба файловые', () => {
    
    
    expect([...PIECE_SET_ORDER]).toEqual(['default', 'sketch']);
    expect([...SVG_SET_IDS]).toEqual(['default', 'sketch']);
    expect(Object.keys(SVG_PIECES)).toEqual(['default', 'sketch']);
  });

  it('превью настроек — те же фигуры, что и на доске', () => {
    for (const id of PIECE_SET_ORDER) {
      expect(piecePreviewOf(id), id).toBe(pieceRenderersOf(id));
    }
  });

  it('исходники фигур остаются в public как эталон', () => {
    
    
    for (const id of PIECE_SET_ORDER) {
      for (const color of ['white', 'black'] as const) {
        for (const code of FILE_CODES) {
          expect(
            existsSync(pieceFile(`${id}/${color[0]}${code}.svg`)),
            `${id}/${color[0]}${code}`,
          ).toBe(true);
        }
      }
    }
  });
});

describe('Наборы фигур: отрисовка', () => {
  it('каждая фигура — свой svg с меткой набора, скрытый от скринридера', () => {
    for (const id of PIECE_SET_ORDER) {
      
      const view = renderSet(id, pieceRenderersOf(id));

      
      
      for (const key of PIECE_KEYS) {
        const svg = view.getByTestId(`${id}-${key}`).querySelector(`svg[data-piece-set="${id}"]`);
        expect(svg, `${id}/${key}`).not.toBeNull();
        expect(svg).toHaveAttribute('aria-hidden', 'true');
      }
      view.unmount();
    }
  });

  it('фигура — контур компонента, а не картинка из файла', () => {
    
    const king = render(<>{pieceRenderersOf('default').wK?.()}</>);

    
    
    expect(king.container.querySelector('image')).toBeNull();
    expect(king.container.querySelectorAll('path').length).toBeGreaterThan(0);
    
    
    expect(king.container.querySelector('svg[data-figure="wK"]')).not.toBeNull();
    expect(king.container.querySelector('[data-piece]')).toBeNull();
    king.unmount();
  });

  it('крест на митре чёрного слона светлый, а не телесного цвета', () => {
    
    
    
    
    const view = render(<>{pieceRenderersOf('sketch').bB?.()}</>);
    const cross = view.container.querySelector('path[stroke-width]');

    
    expect(cross).not.toBeNull();
    expect(cross?.getAttribute('stroke')).toBe('#FFFFFF');
    expect(cross?.getAttribute('stroke')).not.toBe('#252222');
    view.unmount();
  });

  it('нарисованный набор ужат целиком, классика без обёртки', () => {
    
    
    const outerOf = (id: PieceSetId, key: string) => {
      const view = render(<>{pieceRenderersOf(id)[key]?.()}</>);
      const transform = view.container
        .querySelector('svg > g[transform]')
        ?.getAttribute('transform');
      view.unmount();
      return transform ?? '';
    };
    const expected = `translate(500 ${1000 - SKETCH_PIECE_LIFT}) scale(${SKETCH_PIECE_SCALE}) translate(-500 -1000)`;

    
    
    
    expect(SKETCH_PIECE_SCALE).toBeLessThan(1);
    for (const key of PIECE_KEYS) {
      expect(outerOf('sketch', key), key).toBe(expected);
      expect(outerOf('default', key), key).not.toContain('translate(500 1000)');
    }
  });

  it('масштаб фигур выставлен компонентами: пешка и ферзь меньше, слон шире', () => {
    
    const scaleOf = (key: string) => {
      const view = render(<>{pieceRenderersOf('default')[key]?.()}</>);
      const group = view.container.querySelector('g[transform]');
      const transform = group?.getAttribute('transform') ?? '';
      view.unmount();
      const match = /scale\(([\d.]+)(?:,([\d.]+))?\)/.exec(transform);
      return { sx: match ? Number(match[1]) : 1, sy: Number(match?.[2] ?? match?.[1] ?? 1) };
    };

    
    
    
    expect(scaleOf('wP')).toEqual({ sx: 0.85, sy: 0.85 });
    expect(scaleOf('bP')).toEqual({ sx: 0.85, sy: 0.85 });
    expect(scaleOf('wQ')).toEqual({ sx: 0.9, sy: 1.04 });
    expect(scaleOf('bQ')).toEqual({ sx: 0.9, sy: 1.04 });
    expect(scaleOf('wB')).toEqual({ sx: 1.14, sy: 0.94 });
    expect(scaleOf('bB')).toEqual({ sx: 1.14, sy: 0.94 });
    expect(scaleOf('wR')).toEqual({ sx: 0.92, sy: 0.92 });
    expect(scaleOf('bR')).toEqual({ sx: 0.92, sy: 0.92 });
    expect(scaleOf('wN')).toEqual({ sx: 0.94, sy: 0.94 });
    expect(scaleOf('bN')).toEqual({ sx: 0.94, sy: 0.94 });
    expect(scaleOf('wK')).toEqual({ sx: 1, sy: 1 });
  });
});
