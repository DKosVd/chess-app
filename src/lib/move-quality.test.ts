import { describe, expect, it } from 'vitest';
import type { EngineEval, EngineScore } from '@/features/engine/utils/engine-client';
import { MATE_SCORE_CP } from './format-eval';
import {
  evalAfterMoveCp,
  lossVsRootCp,
  moveQualityFromPair,
  whitePovCp,
  whiteWinPercent,
} from './eval-score';
import { MOVE_QUALITY_BANDS, bandOf, moveQualityBand, type MoveQualityBand } from './move-quality';




function evaluation(score: EngineScore | null, complete = true): EngineEval {
  return { score, depth: 20, pv: [], lines: [], complete };
}


function bandAfterLoss(lossCp: number) {
  return moveQualityFromPair(
    evaluation({ kind: 'cp', value: 30 }),
    evaluation({ kind: 'cp', value: lossCp - 30 }),
  );
}

describe('Качество хода: лестница потери', () => {
  it('оценка не изменилась — лучший ход', () => {
    
    expect(bandAfterLoss(0)?.id).toBe('best');
  });

  it.each([
    [1, 'excellent'],
    [20, 'good'],
    [40, 'inaccuracy'],
    [120, 'mistake'],
    [300, 'blunder'],
  ])('потеря %i cp — полоса %s', (lossCp, band) => {
    
    expect(bandAfterLoss(lossCp)?.id).toBe(band);
  });

  it('ход лучше эталона не даёт отрицательной потери', () => {
    
    const band = moveQualityFromPair(
      evaluation({ kind: 'cp', value: -50 }),
      evaluation({ kind: 'cp', value: -80 }),
    );

    
    expect(band?.id).toBe('best');
  });

  it('тон полосы идёт от лестницы', () => {
    
    expect(bandAfterLoss(40)?.tone).toBe('warning');
    expect(bandAfterLoss(120)?.tone).toBe('danger');
  });

  it('полоса по конечной потере: границы включительно, лестница закрыта', () => {
    
    expect(moveQualityBand(0).id).toBe('best');
    expect(moveQualityBand(1).id).toBe('excellent');
    expect(moveQualityBand(35).id).toBe('good');
    expect(moveQualityBand(70).id).toBe('inaccuracy');
    expect(moveQualityBand(150).id).toBe('mistake');
    expect(moveQualityBand(151).id).toBe('blunder');
    
    expect(moveQualityBand(-5).id).toBe('best');
  });
});

describe('Полоса по своему набору границ: один алгоритм на все шкалы', () => {
  
  const scale: readonly MoveQualityBand[] = [
    { id: 'best', maxLossCp: 0, tone: 'success' },
    { id: 'blunder', maxLossCp: Number.POSITIVE_INFINITY, tone: 'danger' },
  ];

  it('берёт ступень из переданного набора, а не из общей лестницы', () => {
    
    expect(bandOf(scale, 0).id).toBe('best');
    expect(bandOf(scale, 1).id).toBe('blunder');
  });

  it('отрицательная потеря — как ноль', () => {
    
    expect(bandOf(scale, -120).id).toBe('best');
  });
});

describe('Качество хода: матовые оценки', () => {
  it('просроченный мат — грубая ошибка', () => {
    
    const band = moveQualityFromPair(
      evaluation({ kind: 'mate', value: 3 }),
      evaluation({ kind: 'mate', value: 4 }),
    );

    
    expect(band?.id).toBe('blunder');
  });

  it('найденный мат — лучший ход', () => {
    
    const band = moveQualityFromPair(
      evaluation({ kind: 'cp', value: 200 }),
      evaluation({ kind: 'mate', value: -2 }),
    );

    
    expect(band?.id).toBe('best');
  });
});

describe('Качество хода: когда судить нельзя', () => {
  it('неполный поиск — качества нет', () => {
    
    const band = moveQualityFromPair(
      evaluation({ kind: 'cp', value: 30 }, false),
      evaluation({ kind: 'cp', value: 30 }),
    );

    
    expect(band).toBeNull();
  });

  it('оценки нет — качества нет', () => {
    
    expect(moveQualityFromPair(evaluation(null), evaluation({ kind: 'cp', value: 30 }))).toBeNull();
  });

  it('пары нет — качества нет', () => {
    
    expect(moveQualityFromPair(undefined, undefined)).toBeNull();
  });

  it('лестница — единый источник границ', () => {
    
    expect(MOVE_QUALITY_BANDS).toHaveLength(6);
    expect(MOVE_QUALITY_BANDS[0]).toMatchObject({ id: 'best', maxLossCp: 0 });
  });
});

describe('Оценка хода и потеря: договор по отсутствию оценки', () => {
  it('оценка «после» считается глазами ходившего', () => {
    
    expect(evalAfterMoveCp(evaluation({ kind: 'cp', value: 30 }))).toBe(-30);
    expect(evalAfterMoveCp(evaluation(null))).toBeNull();
  });

  it('потеря не бывает отрицательной, без любой из оценок — null', () => {
    
    expect(lossVsRootCp(30, -30)).toBe(60);
    expect(lossVsRootCp(-50, -20)).toBe(0);
    expect(lossVsRootCp(30, null)).toBeNull();
    expect(lossVsRootCp(null, 30)).toBeNull();
  });
});

describe('Оценка глазами белых', () => {
  it('знак зависит от того, чей ход в позиции', () => {
    
    expect(whitePovCp({ kind: 'cp', value: 50 }, 'w')).toBe(50);
    expect(whitePovCp({ kind: 'cp', value: 50 }, 'b')).toBe(-50);
  });

  it('мат превращается в мат-скор, оценка отсутствует — null', () => {
    
    expect(whitePovCp({ kind: 'mate', value: 3 }, 'w')).toBe(MATE_SCORE_CP);
    expect(whitePovCp({ kind: 'mate', value: 3 }, 'b')).toBe(-MATE_SCORE_CP);
    expect(whitePovCp({ kind: 'mate', value: -2 }, 'w')).toBe(-MATE_SCORE_CP);
    expect(whitePovCp(null, 'w')).toBeNull();
  });
});

describe('Полоса оценки (логистика по cp)', () => {
  it('равная позиция — половина полосы', () => {
    
    expect(whiteWinPercent(0)).toBeCloseTo(50, 6);
  });

  it('преимущество белых выше половины, чёрных — ниже', () => {
    
    expect(whiteWinPercent(300)).toBeGreaterThan(50);
    expect(whiteWinPercent(-300)).toBeLessThan(50);
  });

  it('шкала симметрична и не выходит за край на огромных оценках', () => {
    
    expect(whiteWinPercent(750) + whiteWinPercent(-750)).toBeCloseTo(100, 6);
    expect(whiteWinPercent(1_000_000)).toBeLessThan(100);
    expect(whiteWinPercent(-1_000_000)).toBeGreaterThan(0);
  });
});
