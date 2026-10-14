import { fireEvent, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { renderApp } from '@/test/render-app';
import { STR } from '@/ui/strings';
import { drillRunHref } from '@/features/drills/constants';


vi.mock('@/features/engine/utils/engine-client', () => ({
  isEngineSupported: () => true,
  engineThreads: () => 1,
  engineThreadChips: () => [1, 2, 4, 8],
  subscribeEngineBuild: () => () => undefined,
  engineBuildSnapshot: () => 'lite-single',
  activeEngineBuild: () => ({
    id: 'lite-single',
    net: 'lite',
    url: '/engines/stockfish-19-lite-single.js',
    sizeMb: 1.7,
    threads: false,
  }),
  analyzePosition: ({ multiPv = 1 }: { multiPv?: number } = {}) => ({
    promise: Promise.resolve({
      score: { kind: 'cp', value: 10000 },
      depth: 18,
      pv: ['a1a8'],
      
      
      lines: [
        { multipv: 1, score: { kind: 'cp', value: 10000 }, pv: ['a1a8'] },
        { multipv: 2, score: { kind: 'cp', value: 900 }, pv: ['a1b1'] },
        { multipv: 3, score: { kind: 'cp', value: 850 }, pv: ['a1c1'] },
      ].slice(0, multiPv),
      complete: true,
    }),
    cancel: () => undefined,
  }),
}));

function clickSquare(square: string) {
  const element = document.querySelector(`[data-square="${square}"]`);
  if (!element) throw new Error(`Клетка ${square} не найдена на доске`);
  fireEvent.click(element);
}


function candidateRows(): HTMLElement[] {
  const list = screen.getByText(STR.drills.candidates).nextElementSibling;
  return Array.from(list?.querySelectorAll('li') ?? []);
}

describe('Дриллы: INTUITION — кандидаты движка', () => {
  it('показывает три лучших хода позиции и помечает среди них сыгранный', async () => {
    
    await renderApp(drillRunHref('INTUITION', 'single'));
    await screen.findByText(STR.drills.answerHint);

    
    clickSquare('a1');
    clickSquare('a8');

    
    expect(await screen.findByText(STR.drills.candidates)).toBeInTheDocument();
    const rows = candidateRows();
    expect(rows).toHaveLength(3);
    expect(rows[0]).toHaveTextContent('Ra8#');
    expect(rows[1]).toHaveTextContent('Rb1');
    expect(rows[2]).toHaveTextContent('Rc1');

    
    expect(rows[0]).toHaveTextContent(STR.drills.playedMark);
    expect(rows[1]).not.toHaveTextContent(STR.drills.playedMark);
  });
});
