import { describe, expect, it } from 'vitest';
import { STR } from '@/ui/strings';
import { leadOf, moodOf } from '@/features/plan/utils/run-summary';


describe('Настроение итога прогона', () => {
  it('больше половины решённых — весёлое лицо', () => {
    expect(moodOf({ total: 2, solved: 2 })).toBe('happy');
    expect(moodOf({ total: 3, solved: 2 })).toBe('happy');
    expect(moodOf({ total: 5, solved: 3 })).toBe('happy');
  });

  it('ровно половина — задумчивое лицо: порог строгий', () => {
    expect(moodOf({ total: 2, solved: 1 })).toBe('thoughtful');
    expect(moodOf({ total: 4, solved: 2 })).toBe('thoughtful');
    
    
    expect(moodOf({ total: 3, solved: 1 })).toBe('thoughtful');
  });

  it('меньше половины — задумчивое лицо', () => {
    expect(moodOf({ total: 5, solved: 1 })).toBe('thoughtful');
    expect(moodOf({ total: 2, solved: 0 })).toBe('thoughtful');
  });

  it('пустой прогон — задумчивое лицо: делить не на что, решённых ноль', () => {
    expect(moodOf({ total: 0, solved: 0 })).toBe('thoughtful');
  });
});

describe('Лид итога прогона', () => {
  it('всё решено — говорит об этом', () => {
    expect(leadOf({ total: 2, solved: 2 })).toBe(STR.daily.runLeadAll);
    
    expect(leadOf({ total: 0, solved: 0 })).toBe(STR.daily.runLeadAll);
  });

  it('ни одной решённой задачи — лид о пропущенных', () => {
    expect(leadOf({ total: 2, solved: 0 })).toBe(STR.daily.runLeadNone);
  });

  it('смешанный прогон — лид о статусах в плане', () => {
    expect(leadOf({ total: 2, solved: 1 })).toBe(STR.daily.runLeadSome);
  });
});
