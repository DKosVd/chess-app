import { describe, expect, it } from 'vitest';
import { reviewBadge } from './review-badge';


describe('Ревью: бейдж готовности', () => {
  it('DUE с наступившим сроком — играть сейчас', () => {
    expect(reviewBadge({ reviewStatus: 'DUE', playNow: true })).toBe('DUE_PLAY_NOW');
  });

  it('LEARNING с наступившим сроком — повторить сейчас', () => {
    expect(reviewBadge({ reviewStatus: 'LEARNING', playNow: true })).toBe('LEARNING_PLAY_NOW');
  });

  it('очередь без наступившего срока — ждёт срока', () => {
    expect(reviewBadge({ reviewStatus: 'DUE', playNow: false })).toBe('WAITING');
    expect(reviewBadge({ reviewStatus: 'LEARNING', playNow: false })).toBe('WAITING');
  });

  it('вне очереди — вне квоты (drill-строки лога)', () => {
    expect(reviewBadge({ reviewStatus: 'NONE', playNow: false })).toBe('NONE');
  });

  it('освоенное не предлагаем играть, даже если срок пришёл', () => {
    expect(reviewBadge({ reviewStatus: 'MASTERED', playNow: true })).toBe('MASTERED');
  });
});
