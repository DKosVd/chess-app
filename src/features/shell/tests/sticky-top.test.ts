import { describe, expect, it } from 'vitest';
import { STICKY_TOP_GAP, stickyTopFor } from '@/features/shell/utils/sticky-top';

describe('stickyTopFor', () => {
  it('оставляет обычный отступ, когда панель помещается в окно', () => {
    expect(stickyTopFor(1000, 600)).toBe(STICKY_TOP_GAP);
  });

  it('уводит top в минус, чтобы был виден нижний элемент высокой панели', () => {
    expect(stickyTopFor(900, 1100)).toBe(-224);
  });

  it('до первого измерения не прыгает', () => {
    expect(stickyTopFor(0, 0)).toBe(STICKY_TOP_GAP);
  });
});
