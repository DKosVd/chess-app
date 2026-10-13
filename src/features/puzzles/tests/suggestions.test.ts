import { describe, expect, it } from 'vitest';
import type { PuzzleCatalogEntry } from '@/api/puzzles';
import type { PuzzleTagRating } from '@/api/profile';
import {
  FREQUENT_THEMES_LIMIT,
  catalogSize,
  frequentThemes,
  weakThemes,
} from '@/features/puzzles/utils/suggestions';


function tag(value: string, rating: number, games: number, kind = 'theme'): PuzzleTagRating {
  return { kind, tag: value, rating, deviation: 80, volatility: 0.06, games };
}

function entry(key: string, count: number): PuzzleCatalogEntry {
  return { key, count };
}

describe('Рекомендации: слабые темы', () => {
  it('берёт темы ниже общего рейтинга и сортирует по отставанию', () => {
    
    const tags = [
      tag('endgame', 2311, 48),
      tag('fork', 1405, 5),
      tag('mateIn1', 1470, 21),
      tag('backRankMate', 1380, 9),
    ];

    
    const weak = weakThemes(tags, 1500);

    
    expect(weak).toEqual([
      { tag: 'backRankMate', rating: 1380, games: 9, deficit: 120 },
      { tag: 'fork', rating: 1405, games: 5, deficit: 95 },
      { tag: 'mateIn1', rating: 1470, games: 21, deficit: 30 },
    ]);
  });

  it('не советует по двум-трём партиям: порог истории', () => {
    
    const tags = [tag('zugzwang', 1200, 3), tag('fork', 1400, 5), tag('pin', 1300, 4)];

    
    const weak = weakThemes(tags, 1500);

    
    expect(weak.map((row) => row.tag)).toEqual(['fork']);
  });

  it('не смешивает дебюты с темами: предлагаются только мотивы', () => {
    
    const tags = [tag('Sicilian_Defense', 1300, 20, 'opening'), tag('fork', 1400, 20)];

    
    const weak = weakThemes(tags, 1500);

    
    expect(weak.map((row) => row.tag)).toEqual(['fork']);
  });

  it('без общего рейтинга рекомендаций нет: сравнивать не с чем', () => {
    
    expect(weakThemes([tag('fork', 1400, 20)], null)).toEqual([]);
    expect(weakThemes([tag('fork', 1400, 20)], undefined)).toEqual([]);
  });

  it('пустая разбивка — пустой список, а не падение', () => {
    expect(weakThemes(undefined, 1500)).toEqual([]);
  });

  it('знает про лимит и не меняет порядок при равном отставании', () => {
    
    const tags = [tag('b', 1400, 5), tag('a', 1400, 9), tag('c', 1400, 5)];

    
    const weak = weakThemes(tags, 1500, 1);

    
    expect(weak).toHaveLength(1);
    expect(weak[0]?.tag).toBe('a');
  });
});

describe('Каталог: частые темы', () => {
  it('ставит сверху темы с большим числом задач и не трогает исходный массив', () => {
    
    const entries = [entry('zugzwang', 31), entry('mateIn1', 412), entry('fork', 388)];

    
    const frequent = frequentThemes(entries, 2);

    
    expect(frequent.map((row) => row.key)).toEqual(['mateIn1', 'fork']);
    expect(entries.map((row) => row.key)).toEqual(['zugzwang', 'mateIn1', 'fork']);
  });

  it('пропускает темы, уже показанные выше: на экране нет двух одинаковых карточек', () => {
    
    const entries = [entry('mateIn1', 412), entry('fork', 388), entry('pin', 301)];

    
    const frequent = frequentThemes(entries, 2, ['mateIn1', 'fork']);

    
    expect(frequent.map((row) => row.key)).toEqual(['pin']);
  });

  it('при равном числе задач порядок задаёт токен — он стабилен между рендерами', () => {
    
    const frequent = frequentThemes([entry('pin', 100), entry('fork', 100)], 2);

    
    expect(frequent.map((row) => row.key)).toEqual(['fork', 'pin']);
  });

  it('по умолчанию отдаёт верхушку каталога, а не весь список', () => {
    
    const entries = Array.from({ length: FREQUENT_THEMES_LIMIT + 5 }, (_, index) =>
      entry(`theme${index}`, 100 - index),
    );

    
    expect(frequentThemes(entries)).toHaveLength(FREQUENT_THEMES_LIMIT);
  });

  it('считает размер каталога: темы и дебюты вместе, пустой ответ — ноль', () => {
    expect(catalogSize({ themes: [entry('fork', 1)], openings: [entry('Ruy_Lopez', 1)] })).toBe(2);
    expect(catalogSize({ themes: [], openings: [] })).toBe(0);
    expect(catalogSize(undefined)).toBe(0);
  });
});
