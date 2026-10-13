import { describe, expect, it } from 'vitest';
import { reviewBadge, reviewChips } from '@/features/review/utils/review-badge';


describe('Ревью: бейдж готовности', () => {
  it('READY — решать сейчас', () => {
    expect(reviewBadge({ reviewStatus: 'READY' })).toBe('READY');
  });

  it('SCHEDULED — ждёт срока', () => {
    expect(reviewBadge({ reviewStatus: 'SCHEDULED' })).toBe('SCHEDULED');
  });

  it('MASTERED — освоено', () => {
    expect(reviewBadge({ reviewStatus: 'MASTERED' })).toBe('MASTERED');
  });

  it('null — позиция вне лестницы (строки журнала и drill-записи)', () => {
    expect(reviewBadge({ reviewStatus: null })).toBe('NONE');
  });
});

describe('Ревью: чипы состояния карточки', () => {
  it('не повторяет один статус дважды: освоенное даёт один чип, а не два «Освоено»', () => {
    
    const chips = reviewChips({
      reviewStatus: 'MASTERED',
      failures: 0,
      hintsUsed: 0,
    });

    
    expect(chips).toEqual(['MASTERED']);
  });

  it('не показывает «вне расписания»: у внеочередной строки статуса нет вовсе', () => {
    
    const chips = reviewChips({
      reviewStatus: null,
      failures: 0,
      hintsUsed: 0,
    });

    
    expect(chips).toEqual([]);
    
    expect(reviewChips({ reviewStatus: null, failures: 1, hintsUsed: 0 })).toEqual(['MISTAKES']);
  });

  it('показывает признаки истории только когда они есть', () => {
    
    const clean = { reviewStatus: 'READY' as const, failures: 0, hintsUsed: 0 };

    
    expect(reviewChips(clean)).toEqual(['READY']);
    expect(reviewChips({ ...clean, failures: 2 })).toEqual(['READY', 'MISTAKES']);
    expect(reviewChips({ ...clean, hintsUsed: 1 })).toEqual(['READY', 'WITH_HELP']);
    expect(reviewChips({ ...clean, failures: 1, hintsUsed: 1 })).toEqual([
      'READY',
      'MISTAKES',
      'WITH_HELP',
    ]);
  });
});
