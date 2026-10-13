import { render, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import type { EngineEval } from '@/features/engine/utils/uci';
import { BoardEnginePanel } from '@/features/analysis/components/board-engine';




vi.mock('@/features/analysis/components/engine-panel', () => ({
  EnginePanel: () => <p>панель движка</p>,
}));


const engine = vi.hoisted(() => ({ evaluation: null as EngineEval | null }));

vi.mock('@/features/analysis/hooks/use-analysis-engine', () => ({
  useAnalysisEngine: () => ({ evaluation: engine.evaluation }),
}));

const FEN = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';


const EVAL: EngineEval = {
  score: null,
  depth: 20,
  pv: ['d2d4', 'd7d5'],
  lines: [
    { multipv: 1, score: null, pv: ['d2d4', 'd7d5'] },
    { multipv: 2, score: null, pv: ['g1f3', 'g8f6'] },
  ],
  complete: true,
};

describe('Стрелки движка на доске', () => {
  it('линии движка уходят в доску стрелками — по одной на вариант', async () => {
    
    engine.evaluation = EVAL;
    const onArrows = vi.fn();

    
    render(<BoardEnginePanel fen={FEN} turn="w" onArrows={onArrows} />);

    
    await waitFor(() => expect(onArrows).toHaveBeenCalled());
    expect(onArrows.mock.calls.at(-1)?.[0]).toEqual([
      expect.objectContaining({ startSquare: 'd2', endSquare: 'd4' }),
      expect.objectContaining({ startSquare: 'g1', endSquare: 'f3' }),
    ]);
  });

  it('уход панели снимает стрелки: они принадлежат её оценке', async () => {
    
    engine.evaluation = EVAL;
    const onArrows = vi.fn();
    const view = render(<BoardEnginePanel fen={FEN} turn="w" onArrows={onArrows} />);
    await waitFor(() => expect(onArrows).toHaveBeenCalled());

    
    view.unmount();

    
    expect(onArrows.mock.calls.at(-1)?.[0]).toEqual([]);
  });

  it('без оценки стрелок нет: доска остаётся чистой', async () => {
    
    engine.evaluation = null;
    const onArrows = vi.fn();

    
    render(<BoardEnginePanel fen={FEN} turn="w" onArrows={onArrows} />);

    
    await waitFor(() => expect(onArrows).toHaveBeenCalledWith([]));
  });
});
