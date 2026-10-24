import { describe, expect, it } from 'vitest';
import type { EngineEval, EngineScore } from '@/features/engine/utils/engine-client';
import { analysisReport } from '@/features/game-review/utils/analysis-report';
import type { ReviewAnalysis } from '@/features/game-review/utils/classify-game';
import type { MoveLabel } from '@/features/game-review/utils/classification';
import { countLabels } from '@/features/game-review/utils/label-counts';
import { importReviewGame } from '@/features/game-review/utils/review-game';
import { STR } from '@/ui/strings';



const PGN = `[White "Белый"]
[Black "Чёрный"]
[Result "1-0"]

1. e4 e5 2. Nf3 Nc6 *`;

function game(pgn = PGN) {
  const imported = importReviewGame(pgn);
  if (!imported.game) throw new Error(`Партия не разобралась: ${imported.error}`);
  return imported.game;
}

const EVAL: EngineEval = {
  score: { kind: 'cp', value: 20 } as EngineScore,
  depth: 14,
  pv: [],
  lines: [],
  complete: true,
};


function analysis(
  labels: (MoveLabel | null)[],
  losses: number[] = labels.map(() => 0),
  accuracy: ReviewAnalysis['accuracy'] = { white: 92.35, black: 78.5 },
): ReviewAnalysis {
  const moves = labels.map((label, index) => ({
    label,
    lossCp: losses[index] ?? 0,
    hint: '',
  }));
  return {
    evaluations: [EVAL, ...labels.map(() => EVAL)],
    moves,
    accuracy,
    counts: countLabels(moves),
  };
}

describe('Отчёт о разборе: что в нём сказано', () => {
  it('называет партию, глубину и точность обеих сторон', () => {
    
    const text = analysisReport({ game: game(), analysis: analysis(['good']), depth: 14 });

    
    expect(text).toContain('Белый — Чёрный · 1-0');
    expect(text).toContain('Глубина разбора: 14');
    expect(text).toContain('белые 92.3 %, чёрные 78.5 %');
  });

  it('перечисляет только набранные метки и по канону порядка', () => {
    
    const text = analysisReport({
      game: game(),
      analysis: analysis(['blunder', 'inaccuracy', 'good', 'blunder'], [320, 60, 0, 280]),
      depth: 12,
    });

    
    expect(text).toContain(`${STR.classification.blunder} — 2`);
    expect(text).toContain(`${STR.classification.inaccuracy} — 1`);
    expect(text).not.toContain(`${STR.classification.brilliant} — 0`);
  });

  it('в «что исправить» попадают ошибки по убыванию потери, с номером хода', () => {
    
    const text = analysisReport({
      game: game(),
      analysis: analysis(['inaccuracy', 'blunder', 'mistake', 'good'], [60, 400, 150, 0]),
      depth: 12,
    });

    
    expect(text).toContain('1... e5');
    expect(text).toContain(`${STR.classification.blunder}, потеря 4.00`);
    expect(text.indexOf('1... e5')).toBeLessThan(text.indexOf('2. Nf3'));
  });

  it('партия без ошибок говорит об этом словом, а не пустым списком', () => {
    
    const text = analysisReport({
      game: game(),
      analysis: analysis(['good', 'good', 'good', 'good']),
      depth: 10,
    });

    
    expect(text).toContain(STR.gameReview.report.noMistakes);
  });

  it('остановленный разбор честно называет точность предварительной', () => {
    
    const text = analysisReport({
      game: game(),
      analysis: analysis(['good'], [0]),
      depth: 14,
      stopped: true,
    });

    
    expect(text).toContain('разбор остановлен');
  });

  it('сторона без ходов остаётся с прочерком, а не с нулём', () => {
    
    const text = analysisReport({
      game: game(),
      analysis: analysis(['good'], [0], { white: 90, black: null }),
      depth: 14,
    });

    
    expect(text).toContain(`чёрные ${STR.gameReview.report.accuracyNone} %`);
  });
});
