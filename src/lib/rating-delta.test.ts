import { describe, expect, it } from 'vitest';
import { formatDelta, ratingDeltaSign } from './rating-delta';



describe('Шаг рейтинга: знак', () => {
  it('рост, падение и ровно — три разных ответа', () => {
    expect(ratingDeltaSign(12)).toBe('good');
    expect(ratingDeltaSign(-8)).toBe('miss');
    
    expect(ratingDeltaSign(0)).toBe('flat');
  });

  it('нет значения — тоже ровно: тон не выдумываем', () => {
    expect(ratingDeltaSign(null)).toBe('flat');
    expect(ratingDeltaSign(undefined)).toBe('flat');
  });
});

describe('Шаг рейтинга: подпись', () => {
  it('печатает знак: рост с плюсом, падение с минусом, ноль без знака', () => {
    expect(formatDelta(12)).toBe('+12');
    expect(formatDelta(-8)).toBe('−8');
    expect(formatDelta(0)).toBe('0');
  });

  it('округляет до целого: в интерфейсе рейтинг целый', () => {
    expect(formatDelta(12.4)).toBe('+12');
    expect(formatDelta(-8.6)).toBe('−9');
    expect(formatDelta(0.4)).toBe('0');
  });
});
