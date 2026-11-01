import { describe, expect, it } from 'vitest';
import {
  markupDrawnArrows,
  markupMarks,
  markupOfDrawn,
} from '@/features/board/utils/markup-styles';


describe('разметка доски ↔ PGN', () => {
  it('буквы превращаются в роли и обратно без потерь', () => {
    const markup = {
      arrows: [{ from: 'd1', to: 'd4', color: 'green' as const }],
      squares: [{ square: 'f3', color: 'red' as const }],
    };

    expect(markupDrawnArrows(markup)).toEqual([{ from: 'd1', to: 'd4', role: 'success' }]);
    expect(markupMarks(markup)).toEqual({ f3: 'danger' });
    expect(markupOfDrawn(markupDrawnArrows(markup), markupMarks(markup))).toEqual(markup);
  });

  it('Shift, Ctrl и Alt дают свои цвета PGN', () => {
    expect(
      markupOfDrawn(
        [
          { from: 'a1', to: 'a2', role: 'primary' },
          { from: 'b1', to: 'b2', role: 'danger' },
        ],
        { e4: 'info' },
      ),
    ).toEqual({
      arrows: [
        { from: 'a1', to: 'a2', color: 'yellow' },
        { from: 'b1', to: 'b2', color: 'red' },
      ],
      squares: [{ square: 'e4', color: 'blue' }],
    });
  });

  it('пустая разметка — это отсутствие поля, а не пустые массивы', () => {
    expect(markupOfDrawn([], {})).toBeUndefined();
    expect(markupDrawnArrows(undefined)).toEqual([]);
    expect(markupMarks(undefined)).toEqual({});
  });

  it('светлая роль политики (ink) в PGN не попадает', () => {
    expect(markupOfDrawn([{ from: 'a1', to: 'a8', role: 'ink' }], {})).toBeUndefined();
  });
});
