import { describe, expect, it } from 'vitest';
import { hasCatalogTab, isAfterLearn } from '@/features/catalog/constants';


describe('Раздел каталога в адресе', () => {
  it('видит выбранный раздел', () => {
    expect(hasCatalogTab('?tab=courses')).toBe(true);
    expect(hasCatalogTab('?tab=ideas')).toBe(true);
    expect(hasCatalogTab('?tab=games')).toBe(true);
  });

  it('пустой адрес и мусор разделом не считает', () => {
    expect(hasCatalogTab('')).toBe(false);
    expect(hasCatalogTab('?search=debut')).toBe(false);
    expect(hasCatalogTab('?tab=everything')).toBe(false);
  });
});


describe('Режим самотеста: «после изучения»', () => {
  it('узнаёт значение в разном написании', () => {
    expect(isAfterLearn('AFTER_LEARN')).toBe(true);
    expect(isAfterLearn('after_learn')).toBe(true);
    expect(isAfterLearn('after-learn')).toBe(true);
    expect(isAfterLearn('After Learn')).toBe(true);
  });

  it('«сразу» — не знакомство', () => {
    expect(isAfterLearn('IMMEDIATE')).toBe(false);
    expect(isAfterLearn('immediate')).toBe(false);
  });

  it('неизвестный режим читается как дефолт контракта', () => {
    
    
    expect(isAfterLearn(undefined)).toBe(true);
    expect(isAfterLearn(null)).toBe(true);
  });
});
