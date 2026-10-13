import { describe, expect, it } from 'vitest';
import {
  GUESS_ACPL_FALLBACK,
  GUESS_RATING_BASE,
  GUESS_RATING_MAX,
  GUESS_RATING_MIN,
} from '@/features/drills/constants';
import type { GuessMoveRecord } from '@/features/drills/utils/guess-moves';
import {
  accuracyFromAcpl,
  acplOf,
  clampedToRoot,
  clampGuessRating,
  cleanMovesOf,
  countedMoves,
  estimateGuessRating,
  lossOf,
  ratingFromAcpl,
} from '@/features/drills/utils/guess-rating';



function record(over: Partial<GuessMoveRecord> = {}): GuessMoveRecord {
  return {
    moveNumber: 1,
    userUci: 'e2e4',
    userSan: 'e4',
    playerUci: 'd2d4',
    playerSan: 'd4',
    bestUci: null,
    bestSan: null,
    same: false,
    good: null,
    rootCp: 0,
    userCp: 0,
    beforeFen: '8/8/8/8/8/8/8/8 w - - 0 1',
    linePgn: '',
    playerCp: 0,
    partial: false,
    playerPartial: false,
    ...over,
  };
}

describe('GUESS: потеря за один ход', () => {
  it('считает ход лучшим, если он совпал с ходом движка', () => {
    
    const move = record({ bestUci: 'e2e4', userUci: 'e2e4', rootCp: 100, userCp: 40 });

    
    expect(lossOf(move, 'user')).toBe(0);
  });

  it('считает потерю от корня до оценки после хода', () => {
    
    const move = record({ rootCp: 100, userCp: 40 });

    
    expect(lossOf(move, 'user')).toBe(60);
  });

  it('не даёт ходу быть лучше корня', () => {
    
    
    expect(clampedToRoot(100, 200)).toBe(100);
    expect(lossOf(record({ rootCp: 100, userCp: 200 }), 'user')).toBe(0);
  });

  it('снижает вес потери в уже выигранной позиции', () => {
    
    const move = record({ rootCp: 600, userCp: 400 });

    
    expect(lossOf(move, 'user')).toBe(80);
  });

  it('не судит ход без полной оценки движка', () => {
    
    
    expect(lossOf(record({ rootCp: 100, userCp: 40, partial: true }), 'user')).toBeNull();
    expect(lossOf(record({ rootCp: null, userCp: 40 }), 'user')).toBeNull();
    expect(lossOf(record({ rootCp: 100, userCp: null }), 'user')).toBeNull();
  });

  it('считает стороны независимо: неполная оценка мастера не выкидывает мой ход', () => {
    
    const move = record({ rootCp: 300, userCp: 100, playerCp: null, playerPartial: true });

    
    expect(lossOf(move, 'user')).toBe(160);
    expect(lossOf(move, 'player')).toBeNull();
  });
});

describe('GUESS: средние потери и ходы без потерь', () => {
  it('усредняет потери по ходам с полной оценкой', () => {
    
    const records = [
      record({ bestUci: 'e2e4', userUci: 'e2e4', rootCp: 0, userCp: 0 }),
      record({ rootCp: 200, userCp: 0 }),
    ];

    
    expect(acplOf(records, 'user')).toBe(100);
    expect(countedMoves(records, 'user')).toBe(2);
  });

  it('берёт запасное значение, если считать нечего', () => {
    
    const records = [record({ rootCp: 100, userCp: 40, partial: true })];

    
    expect(acplOf(records, 'user')).toBe(GUESS_ACPL_FALLBACK);
    expect(acplOf([], 'user')).toBe(GUESS_ACPL_FALLBACK);
    expect(countedMoves(records, 'user')).toBe(0);
  });

  it('считает ходы без потерь по общей лестнице качества', () => {
    
    const records = [
      record({ bestUci: 'e2e4', userUci: 'e2e4', rootCp: 0, userCp: 0 }),
      record({ rootCp: 200, userCp: 0 }),
    ];

    
    expect(cleanMovesOf(records, 'user')).toEqual({ count: 1, share: 50 });
  });

  it('не делит на ноль, когда ходов с оценкой нет', () => {
    
    expect(cleanMovesOf([record({ partial: true })], 'user')).toEqual({ count: 0, share: 0 });
    expect(cleanMovesOf([], 'user')).toEqual({ count: 0, share: 0 });
  });
});

describe('GUESS: перевод ACPL в рейтинг', () => {
  it('даёт базовый рейтинг при идеальной игре', () => {
    
    expect(ratingFromAcpl(0)).toBe(GUESS_RATING_BASE);
    expect(accuracyFromAcpl(0)).toBe(100);
  });

  it('снижает рейтинг с ростом средних потерь', () => {
    
    
    expect(ratingFromAcpl(100)).toBe(1140);
    expect(ratingFromAcpl(100)).toBeLessThan(ratingFromAcpl(0));
    expect(accuracyFromAcpl(100)).toBe(61);
  });

  it('держит рейтинг в границах шкалы', () => {
    
    expect(clampGuessRating(100)).toBe(GUESS_RATING_MIN);
    expect(clampGuessRating(5000)).toBe(GUESS_RATING_MAX);
  });
});

describe('GUESS: оценка силы по партии', () => {
  it('не оценивает партию без ходов', () => {
    
    expect(estimateGuessRating({ records: [], playerElo: 1500 })).toBeNull();
  });

  it('поднимает оценку к силе игрока партии и упирается в потолок', () => {
    
    const records = [record({ rootCp: 300, userCp: 100, playerCp: 0 })];

    
    const estimate = estimateGuessRating({ records, playerElo: 2800 });

    
    expect(estimate).not.toBeNull();
    expect(estimate?.acpl).toBe(160);
    expect(estimate?.playerAcpl).toBe(300);
    expect(estimate?.base).toBe(626);
    expect(estimate?.adjusted).toBe(true);
    expect(estimate?.rating).toBe(GUESS_RATING_MAX);
    expect(estimate?.cleanMoves).toBe(0);
    expect(estimate?.counted).toBe(1);
    expect(estimate?.total).toBe(1);
  });

  it('ограничивает оценку сверху, когда игра слабее игрока партии', () => {
    
    const records = [record({ rootCp: 100, userCp: 0, playerCp: 50 })];

    
    const estimate = estimateGuessRating({ records, playerElo: 1500 });

    
    expect(estimate?.acpl).toBe(100);
    expect(estimate?.playerAcpl).toBe(40);
    expect(estimate?.base).toBe(1140);
    expect(estimate?.adjusted).toBe(true);
    expect(estimate?.rating).toBe(1020);
  });

  it('не поправляет оценку, когда Elo игрока неизвестен или потери равны', () => {
    
    const records = [record({ rootCp: 300, userCp: 100, playerCp: 100 })];

    
    const withoutElo = estimateGuessRating({ records, playerElo: null });
    expect(withoutElo?.rating).toBe(626);
    expect(withoutElo?.adjusted).toBe(false);
    expect(withoutElo?.playerElo).toBeNull();

    const sameLosses = estimateGuessRating({ records, playerElo: 1000 });
    expect(sameLosses?.rating).toBe(626);
    expect(sameLosses?.adjusted).toBe(false);
  });
});
