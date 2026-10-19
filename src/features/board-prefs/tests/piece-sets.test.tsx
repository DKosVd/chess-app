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
import { STR } from '@/ui/strings';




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


const FILE_PIECES = ['pawn', 'rook', 'knight', 'bishop', 'queen', 'king'] as const;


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

  it('состав списка интерфейса, номеров контракта и подписей совпадает', () => {
    
    
    const expected = Object.keys(BOARD_PIECE_SET_NUMBER).sort();
    expect([...PIECE_SET_ORDER].sort()).toEqual(expected);
    expect(Object.keys(STR.settings.pieces).sort()).toEqual(expected);
  });

  it('наборов ровно шесть, и это файловые наборы', () => {
    
    
    const expected = ['base', 'classic', 'flat', 'gradient', 'transparent', 'wood'];
    expect([...PIECE_SET_ORDER]).toEqual(expected);
    expect([...SVG_SET_IDS]).toEqual(expected);
    expect(Object.keys(SVG_PIECES).sort()).toEqual([...expected].sort());
  });

  it('превью настроек — те же фигуры, что и на доске', () => {
    for (const id of PIECE_SET_ORDER) {
      expect(piecePreviewOf(id), id).toBe(pieceRenderersOf(id));
    }
  });

  it('у каждого набора на диске лежат свои 12 SVG-файлов', () => {
    
    for (const id of PIECE_SET_ORDER) {
      for (const color of ['white', 'black'] as const) {
        for (const piece of FILE_PIECES) {
          expect(
            existsSync(pieceFile(`${id}/${color}-${piece}.svg`)),
            `${id}/${color}-${piece}`,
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
    
    const classic = render(<>{pieceRenderersOf('classic').wK?.()}</>);
    const wood = render(<>{pieceRenderersOf('wood').bP?.()}</>);

    
    expect(classic.container.querySelector('image')?.getAttribute('href')).toBe(
      '/pieces/classic/white-king.svg',
    );
    expect(wood.container.querySelector('image')?.getAttribute('href')).toBe(
      '/pieces/wood/black-pawn.svg',
    );
    classic.unmount();
    wood.unmount();
  });
});
