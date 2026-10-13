import { describe, expect, it } from 'vitest';
import { MOVE_LABEL_ORDER } from '@/features/game-review/utils/classification';
import { countLabels, emptyLabelCounts } from '@/features/game-review/utils/label-counts';



describe('Сводка по меткам', () => {
  it('считает метки по сторонам: нечётные полуходы — белые, чётные — чёрные', () => {
    
    const moves = [
      { label: 'best' },
      { label: 'blunder' },
      { label: 'inaccuracy' },
      { label: 'best' },
    ] as const;

    
    const counts = countLabels(moves);

    
    expect(counts.best).toEqual({ white: 1, black: 1 });
    expect(counts.blunder).toEqual({ white: 0, black: 1 });
    expect(counts.inaccuracy).toEqual({ white: 1, black: 0 });
  });

  it('непосчитанный ход не попадает ни в одну графу', () => {
    
    const moves = [{ label: null }, { label: null }, { label: 'good' }] as const;

    
    const counts = countLabels(moves);

    
    expect(counts.good).toEqual({ white: 1, black: 0 });
    expect(counts.blunder).toEqual({ white: 0, black: 0 });
  });

  it('пустая сводка содержит все девять меток по каноническому порядку', () => {
    
    const counts = emptyLabelCounts();

    
    expect(Object.keys(counts)).toEqual([...MOVE_LABEL_ORDER]);
    expect(countLabels([])).toEqual(counts);
  });
});
