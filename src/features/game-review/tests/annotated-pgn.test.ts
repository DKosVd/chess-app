import { describe, expect, it } from 'vitest';
import type { EngineEval, EngineScore } from '@/features/engine/utils/engine-client';
import { annotatedPgn } from '@/features/game-review/utils/annotated-pgn';
import type { ReviewAnalysis } from '@/features/game-review/utils/classify-game';
import { emptyLabelCounts } from '@/features/game-review/utils/label-counts';
import { EMPTY_REVIEW_GAME, importReviewGame } from '@/features/game-review/utils/review-game';
import { STR } from '@/ui/strings';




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


function analysis(scores: (EngineScore | null)[], labels: (string | null)[]): ReviewAnalysis {
  return {
    evaluations: scores.map((value) => evaluation(value)),
    moves: labels.map((label) => ({
      label: label === null ? null : (label as ReviewAnalysis['moves'][number]['label']),
      lossCp: 0,
      hint: '',
    })),
    accuracy: { white: 90, black: 80 },
    counts: emptyLabelCounts(),
  };
}

describe('Аннотированный PGN: теги и ходы', () => {
  it('пишет заголовки, ходы с номерами и результат', () => {
    
    const parsed = game();

    
    const text = annotatedPgn(
      parsed,
      analysis(
        [score('cp', 20), score('cp', 30), score('cp', 10), score('cp', 5)],
        ['best', 'good', 'inaccuracy'],
      ),
      14,
    );

    
    expect(text).toContain('[Event "Проверка"]');
    expect(text).toContain('[White "Белый"]');
    expect(text).toContain('[Result "1-0"]');
    expect(text).toContain('1. e4');
    expect(text).toContain('1... e5');
    expect(text).toContain('2. Nf3');
  });

  it('оценка — глазами белых: у хода чёрных знак переворачивается', () => {
    
    
    const parsed = game();

    
    const text = annotatedPgn(
      parsed,
      analysis(
        [score('cp', 20), score('cp', -30), score('cp', 10), score('cp', 5)],
        ['best', 'best', 'best'],
      ),
      14,
    );

    
    expect(text).toContain('1. e4 { [%eval 0.30]');
    expect(text).toContain('1... e5 { [%eval 0.10]');
  });

  it('мат пишется тегом `#N`, а метка — словом из локали', () => {
    
    const parsed = game();

    
    const text = annotatedPgn(
      parsed,
      analysis(
        [score('cp', 20), score('cp', -30), score('mate', 3), score('cp', 5)],
        ['best', 'brilliant', 'good'],
      ),
      14,
    );

    
    expect(text).toContain('1... e5 { [%eval #3]');
    expect(text).toContain(STR.classification.brilliant);
  });

  it('непосчитанный ход остаётся без оценки, но с меткой', () => {
    
    const parsed = game();

    
    const text = annotatedPgn(
      parsed,
      analysis(
        [score('cp', 20), score('cp', -30), score('cp', 10), null],
        ['best', 'best', 'good'],
      ),
      14,
    );

    
    expect(text).toContain('2. Nf3 { хороший ход }');
    expect(text).not.toContain('2. Nf3 { [%eval');
  });

  it('партия без ходов пишется одним результатом', () => {
    

    
    const text = annotatedPgn(EMPTY_REVIEW_GAME, analysis([score('cp', 0)], []), 14);

    
    expect(text.trimEnd().endsWith('*')).toBe(true);
    expect(text).toContain('[Result "*"]');
  });
});
