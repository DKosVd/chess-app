import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import type { EngineEval } from '@/features/engine/utils/engine-client';
import { analysisPolicy } from '@/features/engine/utils/policy';
import { play } from '@/features/board/utils/chess-utils';
import { DEFAULT_ANALYSIS_SETTINGS } from '@/features/analysis/utils/analysis-settings';
import { ANALYSIS_START_FEN } from '@/features/analysis/constants';
import { rememberEvaluation } from '@/features/analysis/utils/eval-cache';
import { waitForMoves } from '@/test/analysis';
import { renderApp } from '@/test/render-app';
import { STR } from '@/ui/strings';
import { pgnHref } from '@/features/analysis/constants';




const ANALYSIS = analysisPolicy(DEFAULT_ANALYSIS_SETTINGS);


function evaluation(value: number): EngineEval {
  return { score: { kind: 'cp', value }, depth: 18, pv: [], lines: [], complete: true };
}


function fenAfter(uci: string): string {
  const played = play(ANALYSIS_START_FEN, uci);
  if (!played) throw new Error(`Ход ${uci} не сыгрался от стартовой позиции`);
  return played.fen;
}


async function openLine() {
  await renderApp(pgnHref('1. e4 e5'));
  await waitForMoves();
}


function badgeOf(san: string): string | null {
  const button = screen.getByRole('button', { name: new RegExp(`^${san}`) });
  return button.querySelector('[title]')?.getAttribute('title') ?? null;
}

describe('Анализ: качество хода из кэша оценок', () => {
  it('бейдж появляется, когда есть обе оценки — до и после хода', async () => {
    
    
    
    rememberEvaluation(ANALYSIS_START_FEN, ANALYSIS, evaluation(30));
    rememberEvaluation(fenAfter('e2e4'), ANALYSIS, evaluation(-30));

    
    await openLine();

    
    expect(badgeOf('e4')).toBe(STR.quality.best);
    expect(badgeOf('e5')).toBeNull();
  });

  it('без оценок бейджей нет: качество набирается по мере прохода позиций', async () => {
    
    await openLine();

    
    expect(badgeOf('e4')).toBeNull();
    expect(badgeOf('e5')).toBeNull();
  });

  it('неполный поиск в качество не идёт', async () => {
    
    rememberEvaluation(ANALYSIS_START_FEN, ANALYSIS, evaluation(30));
    rememberEvaluation(fenAfter('e2e4'), ANALYSIS, { ...evaluation(-30), complete: false });

    
    await openLine();

    
    expect(badgeOf('e4')).toBeNull();
  });
});
