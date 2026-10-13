import { describe, expect, it } from 'vitest';
import { menuDefaultOf, type MenuEntry } from '@/features/shell/utils/sidebar-default';


const ROWS: readonly MenuEntry[] = [
  { path: '/catalog/ideas/:id', chrome: 'board', menu: 'keep' },
  { path: '/catalog', chrome: 'board' },
  { path: '/analysis', chrome: 'board' },
  { path: '/', chrome: 'default' },
];


const at = (path: string) => (pattern: string) => pattern === path;

describe('Умолчание раскрытости меню', () => {
  it('поверхность с доской сворачивает меню', () => {
    expect(menuDefaultOf(ROWS, at('/analysis'))).toBe(false);
  });

  it('каталог просит меню не сворачивать — умолчания у него нет', () => {
    expect(menuDefaultOf(ROWS, at('/catalog/ideas/:id'))).toBeNull();
  });

  it('обычная страница умолчания не задаёт: раскрытость решает человек', () => {
    expect(menuDefaultOf(ROWS, at('/'))).toBeNull();
  });

  it('без совпадения адреса (404, гостевая) умолчания нет', () => {
    expect(menuDefaultOf(ROWS, at('/nope'))).toBeNull();
  });

  it('берётся первое совпадение: частный адрес объявлен раньше общего', () => {
    const rows: readonly MenuEntry[] = [
      { path: '/catalog/courses/:id/review', chrome: 'board', menu: 'keep' },
      { path: '/catalog/courses/:id', chrome: 'board' },
    ];
    const asked: string[] = [];
    const match = (pattern: string) => {
      asked.push(pattern);
      return pattern.startsWith('/catalog/courses');
    };
    
    expect(menuDefaultOf(rows, match)).toBeNull();
    expect(asked).toEqual(['/catalog/courses/:id/review']);
  });
});
