import { describe, expect, it } from 'vitest';
import type { EngineScore } from '@/features/engine/utils/uci';
import { classifyMove, type ClassifyInput } from '@/features/game-review/utils/classification';
import { REVIEW_QUALITY_BANDS } from '@/features/game-review/constants';



const cp = (value: number): EngineScore => ({ kind: 'cp', value });
const mate = (value: number): EngineScore => ({ kind: 'mate', value });


function verdict(
  scoreBefore: EngineScore | null,
  scoreAfter: EngineScore | null,
  extra: Partial<Pick<ClassifyInput, 'isSacrifice' | 'isBestMove' | 'isPromotion'>> = {},
) {
  return classifyMove({
    scoreBefore,
    scoreAfter,
    isSacrifice: extra.isSacrifice ?? false,
    isBestMove: extra.isBestMove ?? false,
    isPromotion: extra.isPromotion ?? false,
  });
}

describe('Классификация: базовая лестница', () => {
  
  
  it.each([
    [0, 'best'],
    [1, 'excellent'],
    [9, 'excellent'],
    [10, 'good'],
    [44, 'good'],
    [45, 'inaccuracy'],
    [99, 'inaccuracy'],
    [100, 'mistake'],
    [299, 'mistake'],
    [300, 'blunder'],
  ])('потеря %i cp — метка %s', (lossCp, label) => {
    expect(verdict(cp(0), cp(lossCp))?.label).toBe(label);
  });

  it('пользуется своей шкалой, а не общей лестницей', () => {
    
    
    const result = verdict(cp(0), cp(80));

    
    expect(result?.label).toBe('inaccuracy');
  });

  it('шкала закрыта грубой ошибкой — ступень есть всегда', () => {
    
    expect(REVIEW_QUALITY_BANDS.at(-1)?.id).toBe('blunder');
  });

  it('улучшение оценки — лучший ход, а не отрицательная потеря', () => {
    
    const result = verdict(cp(0), cp(-50));

    
    expect(result?.label).toBe('best');
    expect(result?.lossCp).toBe(0);
  });

  it('без одной из оценок судить нельзя', () => {
    expect(verdict(null, cp(0))).toBeNull();
    expect(verdict(cp(0), null)).toBeNull();
  });

  it('сыгранный лучший ход не считается потерей, а тот же ход без первого места — считается', () => {
    
    
    const best = verdict(cp(0), cp(200), { isBestMove: true });
    const same = verdict(cp(0), cp(200));

    
    expect(best?.label).toBe('best');
    expect(best?.lossCp).toBe(0);
    expect(same?.label).toBe('mistake');
    expect(same?.lossCp).toBe(200);
  });
});

describe('Классификация: надстройки над лестницей', () => {
  it('жертва без ухудшения и с перевесом — блестящий ход', () => {
    
    const result = verdict(cp(100), cp(-300), { isSacrifice: true });

    
    expect(result?.label).toBe('brilliant');
  });

  it('граница блестящей жертвы — ровно две пешки перевеса', () => {
    
    const exact = verdict(cp(100), cp(-200), { isSacrifice: true });
    const below = verdict(cp(100), cp(-199), { isSacrifice: true });

    
    expect(exact?.label).toBe('brilliant');
    expect(below?.label).toBe('great');
  });

  it('превращение пешки блестящим не бывает', () => {
    
    
    const promotion = verdict(cp(100), cp(-200), {
      isSacrifice: true,
      isPromotion: true,
    });

    
    expect(promotion?.label).toBe('great');
  });

  it('жертва без перевеса двух пешек — сильный ход', () => {
    
    const result = verdict(cp(50), cp(-100), { isSacrifice: true });

    
    expect(result?.label).toBe('great');
  });

  it('жертва с потерей — надстройки нет', () => {
    
    const result = verdict(cp(50), cp(-40), { isSacrifice: true });

    
    expect(result?.label).toBe('good');
    expect(result?.lossCp).toBe(10);
  });

  it('жертва без ухудшения и с перевесом — блестящая на любой глубине (партия пользователя)', () => {
    
    
    
    const at10 = verdict(cp(107), cp(-580), { isSacrifice: true });
    const at12 = verdict(cp(200), cp(-215), { isSacrifice: true });
    const at14 = verdict(cp(553), cp(-560), { isSacrifice: true });
    const at16 = verdict(cp(547), cp(-579), { isSacrifice: true });

    
    expect([at10?.label, at12?.label, at14?.label, at16?.label]).toEqual([
      'brilliant',
      'brilliant',
      'brilliant',
      'brilliant',
    ]);
  });

  it('выигранная позиция сама по себе надстройку не даёт', () => {
    
    const result = verdict(cp(400), cp(-400));

    
    expect(result?.label).toBe('best');
  });

  it('переломный ход без жертвы — сильный ход', () => {
    
    const result = verdict(cp(50), cp(-200));

    
    expect(result?.label).toBe('great');
  });

  it('упущенный мат — упущение, а не грубая ошибка', () => {
    
    const result = verdict(mate(3), cp(0));

    
    expect(result?.label).toBe('miss');
  });

  it('упущенный выигрыш — упущение', () => {
    
    const result = verdict(cp(400), cp(-50));

    
    expect(result?.label).toBe('miss');
  });

  it('выигрыш, оставшийся на границе, — не упущение', () => {
    
    const result = verdict(cp(200), cp(-100));

    
    expect(result?.label).toBe('mistake');
  });

  it('если мат теперь у соперника, упущения нет — это грубая ошибка', () => {
    
    const result = verdict(cp(400), mate(2));

    
    expect(result?.label).toBe('blunder');
    expect(result?.lossCp).toBeGreaterThan(150);
  });

  it('малая потеря выигрыша — не упущение', () => {
    
    const result = verdict(cp(400), cp(-300));

    
    expect(result?.label).toBe('mistake');
  });
});
