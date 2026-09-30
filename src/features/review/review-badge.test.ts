import { describe, expect, it } from 'vitest';
import { reviewBadge, reviewChips } from './review-badge';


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

describe('Ревью: чипы состояния карточки', () => {
  it('не повторяет один статус дважды: освоенное даёт один чип, а не два «Освоено»', () => {
    
    const chips = reviewChips({
      reviewStatus: 'MASTERED',
      playNow: true,
      failures: 0,
      hintsUsed: 0,
    });

    
    expect(chips).toEqual(['MASTERED']);
  });

  it('не показывает «вне квоты»: у внеочередной строки статуса нет вовсе', () => {
    
    const chips = reviewChips({
      reviewStatus: 'NONE',
      playNow: false,
      failures: 0,
      hintsUsed: 0,
    });

    
    expect(chips).toEqual([]);
    
    expect(
      reviewChips({ reviewStatus: 'NONE', playNow: false, failures: 1, hintsUsed: 0 }),
    ).toEqual(['MISTAKES']);
  });

  it('показывает признаки истории только когда они есть', () => {
    
    const clean = { reviewStatus: 'DUE' as const, playNow: true, failures: 0, hintsUsed: 0 };

    
    expect(reviewChips(clean)).toEqual(['DUE_PLAY_NOW']);
    expect(reviewChips({ ...clean, failures: 2 })).toEqual(['DUE_PLAY_NOW', 'MISTAKES']);
    expect(reviewChips({ ...clean, hintsUsed: 1 })).toEqual(['DUE_PLAY_NOW', 'WITH_HELP']);
    expect(reviewChips({ ...clean, failures: 1, hintsUsed: 1 })).toEqual([
      'DUE_PLAY_NOW',
      'MISTAKES',
      'WITH_HELP',
    ]);
  });
});
