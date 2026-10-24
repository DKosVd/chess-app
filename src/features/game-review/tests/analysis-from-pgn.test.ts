import { describe, expect, it } from 'vitest';
import type { EngineEval, EngineScore } from '@/features/engine/utils/engine-client';
import { analysisFromAnnotatedPgn } from '@/features/game-review/utils/analysis-from-pgn';
import { annotatedPgn } from '@/features/game-review/utils/annotated-pgn';
import type { ReviewAnalysis } from '@/features/game-review/utils/classify-game';
import { emptyLabelCounts } from '@/features/game-review/utils/label-counts';
import { importReviewGame } from '@/features/game-review/utils/review-game';



const PGN = `[Event "Проверка"]
[White "Белый"]
[Black "Чёрный"]
[Result "1-0"]

1. e4 e5 2. Nf3 *`;

function game(pgn = PGN) {
  const imported = importReviewGame(pgn);
  if (!imported.game) throw new Error(`Партия не разобралась: ${imported.error}`);
  return imported.game;
}

function score(kind: 'cp' | 'mate', value: number): EngineScore {
  return { kind, value } as EngineScore;
}

function evaluation(value: EngineScore | null): EngineEval | null {
  if (value === null) return null;
  return { score: value, depth: 14, pv: [], lines: [], complete: true };
}

function analysis(
  scores: (EngineScore | null)[],
  labels: ReviewAnalysis['moves'][number]['label'][],
): ReviewAnalysis {
  return {
    evaluations: scores.map((value) => evaluation(value)),
    moves: labels.map((label) => ({ label, lossCp: 0, hint: '' })),
    accuracy: { white: null, black: null },
    counts: emptyLabelCounts(),
  };
}

describe('Восстановление разбора из PGN', () => {
  it('возвращает метки, точность и счётчики из комментариев', () => {
    
    const saved = annotatedPgn(
      game(),
      analysis(
        [score('cp', 20), score('cp', -30), score('cp', 10), score('cp', 5)],
        ['best', 'blunder', 'good'],
      ),
      16,
    );

    
    const restored = analysisFromAnnotatedPgn(game(saved));

    
    expect(restored?.moves.map((move) => move.label)).toEqual(['best', 'blunder', 'good']);
    expect(restored?.accuracy.white).toBe(92.5);
    expect(restored?.accuracy.black).toBe(0);
    expect(restored?.counts.blunder).toEqual({ white: 0, black: 1 });
  });

  it('сохраняет глубину заголовком и знак оценки к стороне хода', () => {
    
    const saved = annotatedPgn(
      game(),
      analysis(
        [score('cp', 20), score('cp', -30), score('cp', 10), score('cp', 5)],
        ['best', 'best', 'best'],
      ),
      18,
    );

    
    const restoredGame = game(saved);
    const restored = analysisFromAnnotatedPgn(restoredGame);

    
    expect(restoredGame.headers.Depth).toBe('18');
    expect(restored?.evaluations[1]?.score).toEqual({ kind: 'cp', value: -30 });
  });

  it('мат возвращается матом, а не числом пешек', () => {
    
    const saved = annotatedPgn(
      game(),
      analysis(
        [score('cp', 20), score('cp', 20), score('mate', 3), score('cp', 5)],
        ['best', 'best', 'best'],
      ),
      14,
    );

    
    const restored = analysisFromAnnotatedPgn(game(saved));

    
    expect(restored?.evaluations[2]?.score).toEqual({ kind: 'mate', value: 3 });
  });

  it('партия без меток разбором не считается', () => {
    

    
    expect(analysisFromAnnotatedPgn(game())).toBeNull();
  });
});
