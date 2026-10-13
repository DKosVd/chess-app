import { describe, expect, it } from 'vitest';
import { ACCURACY_WEIGHT, calcAccuracy } from '@/features/game-review/utils/accuracy';



describe('Точность игры', () => {
  it('все лучшие ходы — сто процентов', () => {
    expect(calcAccuracy(['best', 'best'])).toBe(100);
  });

  it('одна грубая ошибка тянет точность вниз по весу', () => {
    
    expect(calcAccuracy(['best', 'blunder'])).toBe(50);
  });

  it('усредняет по весам и округляет до десятой', () => {
    
    expect(calcAccuracy(['excellent', 'good', 'good'])).toBe(88.3);
  });

  it('без ходов точности нет', () => {
    expect(calcAccuracy([])).toBeNull();
  });

  it('веса покрывают все метки', () => {
    
    for (const [label, weight] of Object.entries(ACCURACY_WEIGHT)) {
      expect(weight, label).toBeTypeOf('number');
      expect(weight).toBeGreaterThanOrEqual(0);
      expect(weight).toBeLessThanOrEqual(100);
    }
  });
});
