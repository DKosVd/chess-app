import { describe, expect, it } from 'vitest';
import type { OpeningEntry } from '@/api/openings';
import {
  ECO_SUGGESTIONS_LIMIT,
  ecoSuggestionLabel,
  ecoSuggestions,
} from '@/features/drills/utils/eco-suggestions';




function entry(eco: string, name: string): OpeningEntry {
  return { id: `id-${eco}`, eco, name };
}

describe('Подсказки семьи ECO', () => {
  it('без ввода показывает популярные семьи, включая испанскую', () => {
    
    const result = ecoSuggestions('', []);

    
    
    expect(result.length).toBeGreaterThan(0);
    expect(result.some((suggestion) => suggestion.eco === 'C60')).toBe(true);
    expect(result.every((suggestion) => suggestion.label)).toBe(true);
  });

  it('русское имя семьи находит свой код', () => {
    
    const result = ecoSuggestions('сицил', []);

    
    expect(result.map((suggestion) => suggestion.eco)).toContain('B90');
    expect(result.every((suggestion) => suggestion.label?.toLowerCase().includes('сицил'))).toBe(
      true,
    );
  });

  it('код из справочника находит семью и подписывается её именем', () => {
    
    const result = ecoSuggestions('B90', [entry('B90', 'Sicilian Defense: Najdorf Variation')]);

    
    const found = result.find((suggestion) => suggestion.eco === 'B90');
    expect(found?.name).toBe('Sicilian Defense: Najdorf Variation');
    expect(ecoSuggestionLabel(found!)).toBe('B90 — Сицилианская: Найдорф');
  });

  it('английское название из справочника тоже находит код', () => {
    
    const result = ecoSuggestions('najdorf', [entry('B90', 'Sicilian Defense: Najdorf Variation')]);

    
    expect(result.map((suggestion) => suggestion.eco)).toContain('B90');
  });

  it('результат поиска ограничен — список у поля, а не словарь', () => {
    
    const entries = Array.from({ length: 20 }, (_, index) =>
      entry(`A${String(index + 1).padStart(2, '0')}`, 'Test Opening'),
    );

    
    expect(ecoSuggestions('A', entries).length).toBe(ECO_SUGGESTIONS_LIMIT);
  });

  it('без совпадений список пуст — экран скажет об этом словами', () => {
    
    expect(ecoSuggestions('марсианская', [entry('B90', 'Sicilian')])).toEqual([]);
  });

  it('семья без имени в справочнике подписана кодом', () => {
    
    expect(ecoSuggestionLabel({ eco: 'A00', name: '' })).toBe('A00');
  });
});
