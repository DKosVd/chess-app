import { describe, expect, it } from 'vitest';
import { STR } from './strings';




function leaves(node: unknown, path: string[] = []): [string, string][] {
  if (typeof node === 'string') return [[path.join('.'), node]];
  if (node === null || typeof node !== 'object') return [];
  return Object.entries(node as Record<string, unknown>).flatMap(([key, value]) =>
    leaves(value, [...path, key]),
  );
}

const ALL = leaves(STR);

describe('Словарь: одно имя на раздел', () => {
  it('«Тренинг-рум» из копии исчез: раздел называется «Тренировка»', () => {
    
    expect(ALL.filter(([, value]) => /тренинг-рум/i.test(value))).toEqual([]);
    expect(STR.nav.trainingRoom).toBe('Тренировка');
  });

  it('пункт меню и заголовок страницы называют раздел одинаково', () => {
    
    
    expect(STR.nav.review).toBe(STR.review.title);
    expect(STR.nav.trainDrills).toBe(STR.drills.title);
    expect(STR.nav.gameReview).toBe(STR.gameReview.title);
  });

  it('«Оценка» не осталась голой ни у одного раздела', () => {
    
    
    expect(STR.nav.gameReview).not.toBe('Оценка');
    expect(STR.drills.kinds.EVAL).not.toBe('Оценка');
    expect(STR.review.kinds.EVAL).not.toBe('Оценка');
  });
});

describe('Словарь: одно лицо', () => {
  it('к пользователю обращаются на «ты» во всех строках', () => {
    
    const formal =
      /Попробуйте|Выберите|Попросите|проверьте|сократите|вставьте|Проверьте|\bвас\b|\bвам\b/i;
    expect(ALL.filter(([, value]) => formal.test(value))).toEqual([]);
  });
});

describe('Словарь: один глагол повтора', () => {
  it('все кнопки повтора действия названы одинаково', () => {
    
    const retries = ALL.filter(([path]) => path.endsWith('.retry'));

    
    
    expect(retries.length).toBeGreaterThan(3);
    for (const [path, value] of retries) {
      expect(value, path).toBe(STR.common.retry);
    }
  });
});
