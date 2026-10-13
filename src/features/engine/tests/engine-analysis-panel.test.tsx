import { fireEvent, render, screen } from '@testing-library/react';
import { DEFAULT_POSITION } from 'chess.js';
import { describe, expect, it, vi } from 'vitest';
import type { EngineEval } from '@/features/engine/utils/engine-client';
import { STR } from '@/ui/strings';
import { EngineAnalysisPanel } from '@/features/engine/components/engine-analysis-panel';



const FEN = DEFAULT_POSITION;


const EVAL: EngineEval = {
  score: { kind: 'cp', value: 34 },
  depth: 18,
  pv: ['e2e4', 'e7e5'],
  lines: [],
  complete: true,
};


function panel(
  status: Parameters<typeof EngineAnalysisPanel>[0]['status'],
  evaluation: EngineEval | null,
) {
  const onNext = vi.fn();
  render(<EngineAnalysisPanel fen={FEN} status={status} evaluation={evaluation} onNext={onNext} />);
  return onNext;
}

describe('Движок: панель анализа', () => {
  it('во время поиска показываем статус и держим «Дальше»', () => {
    
    const onNext = panel('loading', null);

    
    expect(screen.getByText(STR.analysis.searching)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: STR.analysis.next }));
    expect(onNext).toHaveBeenCalledTimes(1);
  });

  it('готовый поиск показывает оценку, лучшую линию и глубину', () => {
    
    panel('ready', EVAL);

    
    expect(screen.getByText(/\+0\.3/)).toBeInTheDocument();
    expect(screen.getByText('e4 e5')).toBeInTheDocument();
    expect(screen.getByText(new RegExp(`${STR.analysis.depthLabel}: 18`))).toBeInTheDocument();
  });

  it('готовый поиск без оценки не рисует пустую строку', () => {
    
    panel('ready', { ...EVAL, score: null, pv: [] });

    
    expect(screen.queryByText(/\+0\./)).not.toBeInTheDocument();
    expect(screen.queryByText(STR.analysis.bestLine)).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: STR.analysis.next })).toBeInTheDocument();
  });

  it('недоступный движок и сбой объясняются словами', () => {
    
    panel('unsupported', null);
    expect(screen.getByText(STR.analysis.unsupported)).toBeInTheDocument();

    
    panel('error', null);
    expect(screen.getAllByText(STR.analysis.error).length).toBeGreaterThan(0);
  });
});
