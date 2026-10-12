import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { BOARD_PIECE_SET_NUMBER, type PieceSetId } from '@/api/profile';
import { STR } from '@/ui/strings';
import { FUNNY_PIECES } from './piece-sets/funny';
import { MINIMAL_PIECES } from './piece-sets/minimal';
import { VOLUME_PIECES } from './piece-sets/volume';
import {
  PIECE_SET_ORDER,
  piecePreviewOf,
  pieceRenderersOf,
  type PieceRenderers,
} from './piece-sets';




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


const OWN_SETS: { id: PieceSetId; pieces: PieceRenderers }[] = [
  { id: 'minimal', pieces: MINIMAL_PIECES },
  { id: 'funny', pieces: FUNNY_PIECES },
  { id: 'volume', pieces: VOLUME_PIECES },
];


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

  it('состав списка интерфейса, номеров контракта и подписей совпадает', () => {
    
    
    const expected = Object.keys(BOARD_PIECE_SET_NUMBER).sort();
    expect([...PIECE_SET_ORDER].sort()).toEqual(expected);
    expect(Object.keys(STR.settings.pieces).sort()).toEqual(expected);
  });

  it('у каждого своего набора — своя графика, а не копия соседнего', () => {
    
    expect(MINIMAL_PIECES.wK).not.toBe(FUNNY_PIECES.wK);
    expect(new Set(OWN_SETS.map(({ id }) => id)).size).toBe(OWN_SETS.length);
  });

  it('превью настроек есть у каждого набора: классике достаются библиотечные фигуры', () => {
    for (const id of PIECE_SET_ORDER) {
      
      expect(piecePreviewOf(id).wN, id).toBeTypeOf('function');
      expect(piecePreviewOf(id).bN, id).toBeTypeOf('function');
    }
    
    expect(piecePreviewOf('classic')).not.toBe(MINIMAL_PIECES);
    expect(piecePreviewOf('minimal')).toBe(MINIMAL_PIECES);
  });

  it('набор «Объёмные» рисует картинку из /pieces/volume, вектор — запасной вариант', () => {
    
    const view = render(<>{VOLUME_PIECES.wK?.()}</>);

    
    const image = view.container.querySelector('image');
    expect(image?.getAttribute('href')).toBe('/pieces/volume/white-king.png');
    
    expect(view.container.querySelector('svg[data-piece-set="volume"] g')).not.toBeNull();
    view.unmount();
  });
});

describe('Наши наборы: отрисовка', () => {
  it('каждая фигура — свой svg с меткой своего набора', () => {
    for (const { id, pieces } of OWN_SETS) {
      
      const view = renderSet(id, pieces);

      
      
      for (const key of PIECE_KEYS) {
        expect(
          view.getByTestId(`${id}-${key}`).querySelector(`svg[data-piece-set="${id}"]`),
          `${id}/${key}`,
        ).not.toBeNull();
      }
      view.unmount();
    }
  });

  it('фигуры скрыты от скринридера: доска не является AT-поверхностью', () => {
    
    const view = renderSet('minimal', MINIMAL_PIECES);

    
    const svg = view.getByTestId('minimal-wK').querySelector('svg');
    expect(svg).toHaveAttribute('aria-hidden', 'true');
    expect(svg).toHaveAttribute('focusable', 'false');
  });

  it('обводка контрастна заливке у обеих сторон: иначе фигура пропадает на палитре', () => {
    for (const { id, pieces } of OWN_SETS) {
      
      const view = renderSet(id, pieces);

      
      
      for (const key of PIECE_KEYS) {
        const shape = view.getByTestId(`${id}-${key}`).querySelector('g');
        const fill = shape?.getAttribute('fill') ?? null;
        const stroke = shape?.getAttribute('stroke') ?? null;
        expect(fill, `${id}/${key}`).toMatch(/^#[0-9a-f]{6}$/);
        expect(stroke, `${id}/${key}`).toMatch(/^#[0-9a-f]{6}$/);
        expect(stroke, `${id}/${key}`).not.toBe(fill);
      }
      const white = view.getByTestId(`${id}-wP`).querySelector('g')?.getAttribute('fill');
      const black = view.getByTestId(`${id}-bP`).querySelector('g')?.getAttribute('fill');
      expect(white).not.toBe(black);
      view.unmount();
    }
  });
});
