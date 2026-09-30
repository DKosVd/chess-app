import { describe, expect, it } from 'vitest';
import { ROUTES } from '@/routes';
import {
  CATALOG_TABS,
  catalogTabHref,
  courseIsLearned,
  gameHref,
  ideaHref,
  isCatalogId,
  tabFromSearch,
} from './constants';



const UUID = '06060606-0606-4606-8606-060606060606';

describe('Каталог: ссылки просмотра', () => {
  it('собирает адрес идеи и партии из ROUTES', () => {
    expect(ideaHref(UUID)).toBe(`/catalog/ideas/${UUID}`);
    expect(gameHref(UUID)).toBe(`/catalog/games/${UUID}`);
    expect(ROUTES.catalogIdea).toBe('/catalog/ideas/:id');
    expect(ROUTES.catalogGame).toBe('/catalog/games/:id');
  });

  it('кодирует id в адресе, а не подставляет как есть', () => {
    
    const href = ideaHref('../../profile?x=1');

    
    expect(href).toBe('/catalog/ideas/..%2F..%2Fprofile%3Fx%3D1');
    expect(href.split('?')).toHaveLength(1);
  });

  it('адрес каталога с табом ведёт на каталог с параметром', () => {
    expect(catalogTabHref('ideas')).toBe('/catalog?tab=ideas');
    expect(catalogTabHref('games')).toBe('/catalog?tab=games');
  });
});

describe('Каталог: правило «изучен»', () => {
  it('считает изученным только полный прогресс', () => {
    
    expect(courseIsLearned(0)).toBe(false);
    expect(courseIsLearned(33)).toBe(false);
    expect(courseIsLearned(99)).toBe(false);
    expect(courseIsLearned(100)).toBe(true);
    expect(courseIsLearned(120)).toBe(true);
  });
});

describe('Каталог: таб из строки запроса', () => {
  it('читает известный таб', () => {
    for (const tab of CATALOG_TABS) {
      expect(tabFromSearch(`?tab=${tab}`)).toBe(tab);
    }
  });

  it('чужое и пустое значение даёт «курсы»', () => {
    expect(tabFromSearch('')).toBe('courses');
    expect(tabFromSearch('?tab=')).toBe('courses');
    expect(tabFromSearch('?tab=../etc')).toBe('courses');
    expect(tabFromSearch('?other=ideas')).toBe('courses');
  });
});

describe('Каталог: id материала из адреса', () => {
  it('принимает uuid (в любом регистре) и отвергает всё остальное', () => {
    expect(isCatalogId(UUID)).toBe(true);
    expect(isCatalogId(UUID.toUpperCase())).toBe(true);
    expect(isCatalogId('06060606-0606-4606-8606-060606060606/')).toBe(false);
    expect(isCatalogId('../../profile')).toBe(false);
    expect(isCatalogId('slug')).toBe(false);
    expect(isCatalogId('')).toBe(false);
    expect(isCatalogId(undefined)).toBe(false);
  });
});
