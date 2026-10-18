import { describe, expect, it } from 'vitest';
import type { OpeningFamily } from '@/api/openings';
import {
  OPENING_SUGGESTIONS_LIMIT,
  openingFilterOf,
  openingSuggestions,
} from '@/features/drills/utils/opening-suggestions';



function family(name: string, code: string, items: { eco: string; name: string }[]) {
  return { name, code, variants: items.length, items } satisfies OpeningFamily;
}

const SICILIAN = family('Sicilian Defense', 'B20-B99', [
  { eco: 'B90', name: 'Sicilian Defense: Najdorf Variation' },
  { eco: 'B31', name: 'Sicilian Defense: Rossolimo Attack' },
]);
const RUY = family('Ruy Lopez', 'C60-C99', [{ eco: 'C60', name: 'Ruy Lopez' }]);
const FRENCH = family('French Defense', 'C00-C19', [{ eco: 'C00', name: 'French Defense' }]);
const CATALOG = [RUY, SICILIAN, FRENCH];

describe('Дебют: подсказки поля', () => {
  it('пустой ввод — крупные семьи, чтобы список не открывался пустым', () => {
    
    const result = openingSuggestions('', CATALOG);

    
    expect(result.map((suggestion) => suggestion.name)).toEqual([
      'Sicilian Defense',
      'Ruy Lopez',
      'French Defense',
    ]);
    expect(result.every((suggestion) => suggestion.kind === 'family')).toBe(true);
  });

  it('имя семьи ищется подстрокой без регистра', () => {
    
    const result = openingSuggestions('sicil', CATALOG);

    
    expect(result[0]).toEqual({ kind: 'family', name: 'Sicilian Defense', code: 'B20-B99' });
    expect(result.some((suggestion) => suggestion.kind === 'opening')).toBe(true);
  });

  it('код ECO находит и семью, и вариант', () => {
    
    const result = openingSuggestions('b90', CATALOG);

    
    expect(result).toContainEqual({ kind: 'family', name: 'Sicilian Defense', code: 'B20-B99' });
    expect(result).toContainEqual({
      kind: 'opening',
      name: 'Sicilian Defense: Najdorf Variation',
      eco: 'B90',
    });
  });

  it('имя варианта ищется отдельной подсказкой', () => {
    
    const result = openingSuggestions('najdorf', CATALOG);

    
    expect(result).toEqual([
      { kind: 'opening', name: 'Sicilian Defense: Najdorf Variation', eco: 'B90' },
    ]);
  });

  it('неизвестное имя не придумывает подсказок', () => {
    expect(openingSuggestions('марсианская', CATALOG)).toEqual([]);
  });

  it('список ограничен, и семьи в нём идут первыми', () => {
    
    const many = Array.from({ length: 10 }, (_, index) =>
      family(`Defense ${index}`, `A${index}0`, [
        { eco: `A${index}0`, name: `Defense ${index}: Line` },
      ]),
    );

    
    const result = openingSuggestions('defense', many);

    
    expect(result).toHaveLength(OPENING_SUGGESTIONS_LIMIT);
    expect(result[0]?.kind).toBe('family');
  });
});

describe('Дебют: что уходит в фильтр', () => {
  it('семья — в `family`, вариант — в `opening`, значение — имя', () => {
    expect(openingFilterOf({ kind: 'family', name: 'Ruy Lopez', code: 'C60-C99' })).toEqual({
      family: 'Ruy Lopez',
    });
    expect(
      openingFilterOf({
        kind: 'opening',
        name: 'Sicilian Defense: Najdorf Variation',
        eco: 'B90',
      }),
    ).toEqual({ opening: 'Sicilian Defense: Najdorf Variation' });
  });
});
