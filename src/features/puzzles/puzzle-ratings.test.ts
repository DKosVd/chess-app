import { describe, expect, it } from 'vitest';
import type { PuzzleTagRating } from '@/api/profile';
import {
  categoryNameOf,
  categoryRatingOf,
  puzzleRatingsView,
  ratingChangeOf,
  ratingDeltaSign,
} from './puzzle-ratings';




const TAGS: PuzzleTagRating[] = [
  { kind: 'theme', tag: 'endgame', rating: 2311, deviation: 58, volatility: 0.06, games: 48 },
  { kind: 'theme', tag: 'fork', rating: 1405, deviation: 157, volatility: 0.06, games: 5 },
  {
    kind: 'opening',
    tag: 'Sicilian_Defense',
    rating: 1620,
    deviation: 90,
    volatility: 0.06,
    games: 12,
  },
];

describe('Пазлы: рейтинг категории', () => {
  it('находит строку по виду и тегу', () => {
    
    expect(categoryRatingOf(TAGS, 'theme', 'fork')).toEqual({
      rating: 1405,
      deviation: 157,
      games: 5,
    });
    expect(categoryRatingOf(TAGS, 'opening', 'Sicilian_Defense')?.rating).toBe(1620);
  });

  it('вид не назван — ищет по одному тегу', () => {
    
    expect(categoryRatingOf(TAGS, null, 'endgame')?.rating).toBe(2311);
    expect(categoryRatingOf(TAGS, undefined, 'Sicilian_Defense')?.rating).toBe(1620);
  });

  it('неизвестный тег и пустой вход — это «партий не было», а не ноль', () => {
    
    expect(categoryRatingOf(TAGS, 'theme', 'zugzwang')).toBeNull();
    expect(categoryRatingOf(TAGS, 'theme', '')).toBeNull();
    expect(categoryRatingOf(TAGS, 'theme', null)).toBeNull();
    expect(categoryRatingOf(undefined, 'theme', 'fork')).toBeNull();
  });

  it('имя категории — человеческое, а не токен Lichess', () => {
    
    expect(categoryNameOf('theme', 'fork')).toBe('Вилка');
    expect(categoryNameOf('opening', 'Sicilian_Defense')).toBe('Сицилианская защита');
    
    expect(categoryNameOf('theme', 'rareMotif')).toBe('rareMotif');
    
    expect(categoryNameOf(null, 'fork')).toBe('Вилка');
  });

  it('представление для экрана: общий рейтинг и категория пазла', () => {
    
    const view = puzzleRatingsView(TAGS, 1892, 'theme', 'fork');

    
    expect(view.overall).toBe(1892);
    expect(view.category).toEqual({
      name: 'Вилка',
      rating: { rating: 1405, deviation: 157, games: 5 },
    });
  });

  it('пазл без тега (микс не назвал мотив) показывает только общий рейтинг', () => {
    
    expect(puzzleRatingsView(TAGS, 1892, 'theme', null).category).toBeNull();
    
    expect(puzzleRatingsView(TAGS, undefined, 'theme', 'fork').overall).toBeNull();
  });

  it('строка без партий числа не даёт: «0 партий» — не нулевой рейтинг', () => {
    
    const unplayed: PuzzleTagRating[] = [
      { kind: 'theme', tag: 'fork', rating: 1405, deviation: 157, volatility: 0.06, games: 0 },
    ];

    
    expect(categoryRatingOf(unplayed, 'theme', 'fork')).toBeNull();
    expect(puzzleRatingsView(unplayed, 1500, 'theme', 'fork').category?.rating).toBeNull();
    
    expect(puzzleRatingsView(unplayed, 1500, 'theme', 'fork').category?.name).toBe('Вилка');
  });
});

describe('Пазлы: изменение рейтинга', () => {
  it('шаг восстанавливает прежнее число: было → стало', () => {
    
    const change = ratingChangeOf(1482, 12);

    
    expect(change).toEqual({ before: 1470, after: 1482, delta: 12 });
    expect(ratingChangeOf(1488, -12)).toEqual({ before: 1500, after: 1488, delta: -12 });
  });

  it('шага нет или он нулевой — траектории не рисуем', () => {
    
    expect(ratingChangeOf(1488, 0)).toBeNull();
    expect(ratingChangeOf(1488, null)).toBeNull();
    
    expect(ratingChangeOf(undefined, 12)).toBeNull();
  });

  it('тон шага — по знаку, ноль не «успех»', () => {
    
    expect(ratingDeltaSign(12)).toBe('good');
    expect(ratingDeltaSign(-8)).toBe('miss');
    expect(ratingDeltaSign(0)).toBe('flat');
    expect(ratingDeltaSign(null)).toBe('flat');
  });
});
