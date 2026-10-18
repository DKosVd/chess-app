import { describe, expect, it } from 'vitest';
import { weakSpotText } from '@/features/plan/utils/weak-spot';
import { STR } from '@/ui/strings';


describe('План дня: слабые места словами', () => {
  it('называет категории подписями в порядке контракта', () => {
    
    expect(weakSpotText(['ENDGAME', 'TACTICS'])).toBe(
      `${STR.session.categoryLabels.ENDGAME} · ${STR.session.categoryLabels.TACTICS}`,
    );
  });

  it('незнакомый код показывает как есть, а не пропуском', () => {
    
    expect(weakSpotText(['DEFENSE_2'])).toBe('DEFENSE_2');
  });

  it('пустой список и `null` — новости нет', () => {
    
    expect(weakSpotText([])).toBeNull();
    expect(weakSpotText(null)).toBeNull();
    expect(weakSpotText(undefined)).toBeNull();
  });
});
