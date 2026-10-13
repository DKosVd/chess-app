import { describe, expect, it, vi } from 'vitest';
import type { EngineEval } from '@/features/engine/utils/engine-client';
import {
  analyzeReviewGame,
  reviewPositions,
  type ReviewProgress,
} from '@/features/game-review/utils/classify-game';
import { importReviewGame, type ReviewGame } from '@/features/game-review/utils/review-game';




function game(pgn: string): ReviewGame {
  const result = importReviewGame(pgn);
  if (!result.game) throw new Error(`партия не собралась: ${result.error}`);
  return result.game;
}


function evaluation(cp: number, options: { best?: string; complete?: boolean } = {}): EngineEval {
  return {
    score: { kind: 'cp', value: cp },
    depth: 18,
    pv: options.best ? [options.best] : [],
    lines: [],
    complete: options.complete ?? true,
  };
}

describe('Позиции партии', () => {
  it('стартовая плюс позиция после каждого хода — без дубликатов', () => {
    
    const review = game('1. e4 e5 2. Nf3 Nc6');

    
    const positions = reviewPositions(review);

    
    expect(positions).toHaveLength(5);
    expect(positions[0]).toBe(review.startFen);
    expect(new Set(positions).size).toBe(5);
  });
});

describe('Разбор партии', () => {
  it('метит ходы, объясняет мотив и считает точность по сторонам', async () => {
    
    const review = game('1. e4 e5');
    const scores = [0, 0, 300];
    const analyze = vi.fn(async (fen: string) =>
      evaluation(scores[reviewPositions(review).indexOf(fen)], { best: 'e2e4' }),
    );

    
    const analysis = await analyzeReviewGame(review, analyze);

    
    expect(analysis.moves.map((move) => move.label)).toEqual(['best', 'blunder']);
    expect(analysis.accuracy).toEqual({ white: 100, black: 0 });
    
    expect(analysis.counts.best).toEqual({ white: 1, black: 0 });
    expect(analysis.counts.blunder).toEqual({ white: 0, black: 1 });
    
    expect(analysis.moves[0].hint).not.toBe('');
    expect(analysis.moves[1].hint).not.toBe('');
  });

  it('зовёт прогресс после каждой позиции', async () => {
    
    const review = game('1. e4 e5');
    const progress: ReviewProgress[] = [];

    
    await analyzeReviewGame(
      review,
      async () => evaluation(0),
      (step) => progress.push(step),
    );

    
    expect(progress.map((step) => step.done)).toEqual([1, 2, 3]);
    expect(progress.every((step) => step.total === 3)).toBe(true);
  });

  it('неполную оценку не судит: метки нет, остальные ходы считаются', async () => {
    
    const review = game('1. e4 e5 2. Nf3');
    let call = 0;
    const analyze = async (): Promise<EngineEval | null> => {
      call += 1;
      return call === 2 ? null : evaluation(0);
    };

    
    const analysis = await analyzeReviewGame(review, analyze);

    
    expect(analysis.moves.map((move) => move.label)).toEqual([null, null, 'best']);
    expect(analysis.moves[1].hint).toBe('');
  });

  it('завершённая оценка без числа не судится', async () => {
    
    const review = game('1. e4 e5');
    const analyze = async (): Promise<EngineEval> => ({
      score: null,
      depth: 0,
      pv: [],
      lines: [],
      complete: true,
    });

    
    const analysis = await analyzeReviewGame(review, analyze);

    
    expect(analysis.moves.map((move) => move.label)).toEqual([null, null]);
    expect(analysis.accuracy).toEqual({ white: null, black: null });
  });

  it('отмена прекращает прогон: посчитанное остаётся, остальное без метки', async () => {
    
    const review = game('1. e4 e5 2. Nf3 Nc6');
    const controller = new AbortController();
    const analyze = vi.fn(async () => evaluation(0));

    
    const analysis = await analyzeReviewGame(
      review,
      analyze,
      (step) => {
        if (step.done === 2) controller.abort();
      },
      controller.signal,
    );

    
    expect(analyze).toHaveBeenCalledTimes(2);
    expect(analysis.evaluations).toHaveLength(2);
    expect(analysis.moves.map((move) => move.label)).toEqual(['best', null, null, null]);
    expect(analysis.accuracy).toEqual({ white: 100, black: null });
  });
});
