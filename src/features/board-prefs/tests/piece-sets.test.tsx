import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { BOARD_PIECE_SET_NUMBER, type PieceSetId } from '@/api/profile';
import { SVG_PIECES, SVG_SET_IDS } from '@/features/board-prefs/components/piece-sets/svg-files';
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

  it('набор один — `default` и он файловый', () => {
    
    expect([...PIECE_SET_ORDER]).toEqual(['default']);
    expect([...SVG_SET_IDS]).toEqual(['default']);
    expect(Object.keys(SVG_PIECES)).toEqual(['default']);
  });

  it('превью настроек — те же фигуры, что и на доске', () => {
    for (const id of PIECE_SET_ORDER) {
      expect(piecePreviewOf(id), id).toBe(pieceRenderersOf(id));
    }
  });

  it('у набора на диске лежат свои 12 SVG-файлов', () => {
    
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

  it('фигура — картинка из папки своего набора', () => {
    
    const king = render(<>{pieceRenderersOf('default').wK?.()}</>);
    const pawn = render(<>{pieceRenderersOf('default').bP?.()}</>);

    
    expect(king.container.querySelector('image')?.getAttribute('href')).toBe(
      '/pieces/default/wk.svg',
    );
    expect(pawn.container.querySelector('image')?.getAttribute('href')).toBe(
      '/pieces/default/bp.svg',
    );
    king.unmount();
    pawn.unmount();
  });
});
