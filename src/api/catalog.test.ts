import { describe, expect, it } from 'vitest';
import { sortChapterLines, type CourseVariation } from './catalog';



const line = (id: string, order?: number | null): CourseVariation => ({
  id,
  title: id,
  pgn: '1. e4',
  order,
});

describe('Линии главы: порядок показа', () => {
  it('сортирует по order, а не по порядку в ответе', () => {
    
    const items = [line('c', 3), line('a', 1), line('b', 2)];

    
    expect(sortChapterLines(items).map((variation) => variation.id)).toEqual(['a', 'b', 'c']);
  });

  it('линии без order идут первыми и не переставляются между собой', () => {
    
    
    const items = [line('a'), line('b', 2), line('c')];

    expect(sortChapterLines(items).map((variation) => variation.id)).toEqual(['a', 'c', 'b']);
  });

  it('исходный массив не меняется: ответ запроса остаётся как пришёл', () => {
    
    const items = [line('b', 2), line('a', 1)];

    
    sortChapterLines(items);

    
    expect(items.map((variation) => variation.id)).toEqual(['b', 'a']);
  });
});
