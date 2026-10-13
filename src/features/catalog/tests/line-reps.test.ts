import { describe, expect, it } from 'vitest';
import type { VariationProgress } from '@/api/catalog';
import { progressChanged } from '@/features/catalog/utils/line-reps';




function line(overrides: Partial<VariationProgress> = {}): VariationProgress {
  return {
    variationId: '11111111-1111-4111-8111-111111111111',
    status: 'LEARNING',
    trainedCount: 1,
    independentSolves: 1,
    failures: 0,
    ...overrides,
  };
}

describe('Прогресс после прохода: изменился или нет', () => {
  it('прогресса не было — проход его создаёт', () => {
    expect(progressChanged(line(), null)).toBe(true);
    expect(progressChanged(line(), undefined)).toBe(true);
    expect(progressChanged(line({ trainedCount: 0 }), null)).toBe(false);
  });

  it('верный проход растит серию — засчитан', () => {
    expect(progressChanged(line({ independentSolves: 2 }), line({ independentSolves: 1 }))).toBe(
      true,
    );
  });

  it('промах пишет отказ и сбрасывает серию — тоже засчитан', () => {
    expect(
      progressChanged(
        line({ failures: 1, independentSolves: 0 }),
        line({ failures: 0, independentSolves: 0 }),
      ),
    ).toBe(true);
    
    expect(progressChanged(line({ status: 'SCHEDULED' }), line())).toBe(true);
  });

  it('такой же прогресс — сервер проход не засчитал (no-op до срока)', () => {
    expect(progressChanged(line(), line())).toBe(false);
    expect(
      progressChanged(
        line({ status: 'SCHEDULED', independentSolves: 2 }),
        line({ status: 'SCHEDULED', independentSolves: 2 }),
      ),
    ).toBe(false);
  });
});
