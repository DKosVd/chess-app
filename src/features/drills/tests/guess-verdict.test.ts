import { describe, expect, it } from 'vitest';
import { MOVE_QUALITY_TONE_CLASS } from '@/ui/move-quality-label';
import { STR } from '@/ui/strings';
import { GUESS_DECIDED_CP } from '@/features/drills/constants';
import type { GuessMoveRecord } from '@/features/drills/utils/guess-moves';
import {
  guessMatchLabel,
  guessMoveTone,
  guessMoveVerdict,
  guessSharedMistake,
  guessToneClass,
  isDecidedPosition,
  moveLoss,
  whitePovCp,
} from '@/features/drills/utils/guess-verdict';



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


function recordWithLoss(lossCp: number): GuessMoveRecord {
  return lossCp === 0
    ? record({ bestUci: 'e2e4', userUci: 'e2e4', rootCp: 0, userCp: 0 })
    : record({ rootCp: lossCp, userCp: 0 });
}


function recordSameAsMaster(lossCp: number): GuessMoveRecord {
  return record({ same: true, rootCp: lossCp, userCp: 0 });
}

describe('GUESS: вердикт хода', () => {
  it('называет качество хода по общей лестнице', () => {
    
    expect(guessMoveVerdict(recordWithLoss(0))).toBe(STR.quality.best);
    expect(guessMoveVerdict(recordWithLoss(20))).toBe(STR.quality.good);
    expect(guessMoveVerdict(recordWithLoss(50))).toBe(STR.quality.inaccuracy);
    expect(guessMoveVerdict(recordWithLoss(100))).toBe(STR.quality.mistake);
    expect(guessMoveVerdict(recordWithLoss(200))).toBe(STR.quality.blunder);
  });

  it('не судит ход без оценки движка', () => {
    
    const move = record({ rootCp: 100, userCp: 40, partial: true });

    
    expect(moveLoss(move)).toBeNull();
    expect(guessMoveVerdict(move)).toBe(STR.drills.guessVerdictNoEval);
  });
});

describe('GUESS: тон хода', () => {
  it('красит тон по качеству: зелёный — хорошее, жёлтый — неточность, красный — ошибка', () => {
    
    expect(guessMoveTone(recordWithLoss(0))).toBe('success');
    expect(guessMoveTone(recordWithLoss(35))).toBe('success');
    expect(guessMoveTone(recordWithLoss(50))).toBe('warning');
    expect(guessMoveTone(recordWithLoss(100))).toBe('danger');
  });

  it('оставляет нейтральный тон, когда оценки нет', () => {
    
    const move = record({ partial: true });

    
    expect(guessMoveTone(move)).toBe('muted');
    expect(guessToneClass('muted')).toContain('text-ink-2');
    expect(guessToneClass('muted')).not.toBe(MOVE_QUALITY_TONE_CLASS.success);
  });

  it('берёт классы тона из общей лестницы', () => {
    
    expect(guessToneClass('danger')).toBe(MOVE_QUALITY_TONE_CLASS.danger);
    expect(guessToneClass('warning')).toBe(MOVE_QUALITY_TONE_CLASS.warning);
  });
});

describe('GUESS: совпадение с партией', () => {
  it('показывает чип, только когда ход совпал с ходом мастера', () => {
    
    expect(guessMatchLabel(record({ same: true }))).toBe(STR.drills.guessMatch);
    expect(guessMatchLabel(record({ same: false }))).toBeNull();
  });
});

describe('GUESS: ошибка мастера, разделённая со игроком', () => {
  it('пишет про общую ошибку, когда мастер тоже сыграл плохо', () => {
    
    expect(guessSharedMistake(recordSameAsMaster(100))).toBe(STR.drills.guessMasterMistake);
    expect(guessSharedMistake(recordSameAsMaster(200))).toBe(STR.drills.guessMasterMistake);
  });

  it('молчит, когда мастер сыграл нормально', () => {
    
    expect(guessSharedMistake(recordSameAsMaster(0))).toBeNull();
    expect(guessSharedMistake(recordSameAsMaster(20))).toBeNull();
    expect(guessSharedMistake(recordSameAsMaster(50))).toBeNull();
  });

  it('молчит, когда мой ход не совпал с ходом мастера', () => {
    
    const own = record({ same: false, rootCp: 200, userCp: 0 });

    
    expect(guessSharedMistake(own)).toBeNull();
  });

  it('молчит без оценки движка', () => {
    
    expect(guessSharedMistake(record({ same: true, partial: true }))).toBeNull();
  });
});

describe('GUESS: решённая позиция', () => {
  it('предупреждает о решённой позиции только на большом перевесе', () => {
    
    expect(isDecidedPosition(GUESS_DECIDED_CP)).toBe(true);
    expect(isDecidedPosition(-GUESS_DECIDED_CP)).toBe(true);
    expect(isDecidedPosition(GUESS_DECIDED_CP - 1)).toBe(false);
    expect(isDecidedPosition(null)).toBe(false);
  });
});

describe('Оценка в отчёте — глазами белых', () => {
  
  const WHITE_TO_MOVE = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
  const BLACK_TO_MOVE = 'rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1';

  it('у хода белых знак остаётся: +1.20 — перевес белых', () => {
    expect(whitePovCp(120, WHITE_TO_MOVE)).toBe(120);
  });

  it('у хода чёрных знак меняется: их +1.20 читается как перевес белых −1.20', () => {
    
    
    expect(whitePovCp(120, BLACK_TO_MOVE)).toBe(-120);
  });
});
