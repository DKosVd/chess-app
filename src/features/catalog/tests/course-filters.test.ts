import { describe, expect, it } from 'vitest';
import { ROUTES } from '@/routes';
import {
  catalogHref,
  catalogTabHref,
  courseFiltersFromSearch,
  courseFiltersKey,
  hasCourseFilters,
} from '@/features/catalog/constants';



describe('Каталог: адрес с фильтрами курсов', () => {
  it('пустые фильтры дают адрес только с табом', () => {
    expect(catalogHref('courses')).toBe(`${ROUTES.catalog}?tab=courses`);
    expect(catalogTabHref('courses')).toBe(catalogHref('courses'));
  });

  it('собирает все три фильтра в одну строку запроса', () => {
    
    const href = catalogHref('courses', { premium: true, kind: 'ENDGAME', inProgress: false });

    
    expect(href).toBe(`${ROUTES.catalog}?tab=courses&premium=true&kind=ENDGAME&inProgress=false`);
  });

  it('различает «не сужаем» и `false`', () => {
    
    
    expect(courseFiltersFromSearch('?tab=courses')).toEqual({});
    expect(courseFiltersFromSearch('?premium=false')).toEqual({ premium: false });
    expect(courseFiltersFromSearch('?inProgress=false')).toEqual({ inProgress: false });
  });

  it('читает обратно то, что записал: адрес и разбор не расходятся', () => {
    
    const filters = { premium: false, kind: 'OPENING', inProgress: true } as const;

    
    const parsed = courseFiltersFromSearch(catalogHref('courses', filters));

    
    expect(parsed).toEqual(filters);
    expect(hasCourseFilters(parsed)).toBe(true);
  });

  it('мусор в чужой ссылке читается как «фильтра нет»', () => {
    
    expect(courseFiltersFromSearch('?premium=maybe&kind=WIZARD&inProgress=1')).toEqual({});
    expect(courseFiltersFromSearch('')).toEqual({});
    expect(hasCourseFilters({})).toBe(false);
  });

  it('ключ кэша одинаков у одного набора и разный у разных', () => {
    
    expect(courseFiltersKey({ kind: 'TACTICS', premium: true })).toBe(
      courseFiltersKey({ premium: true, kind: 'TACTICS' }),
    );
    expect(courseFiltersKey({})).toBe('');
    expect(courseFiltersKey({ kind: 'TACTICS' })).not.toBe(courseFiltersKey({ kind: 'MIXED' }));
  });
});
