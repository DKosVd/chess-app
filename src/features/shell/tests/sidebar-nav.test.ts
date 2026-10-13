import { describe, expect, it } from 'vitest';
import { sidebarNavOf, type SidebarNavEntry } from '@/features/shell/utils/sidebar-nav';




const ENTRIES: readonly SidebarNavEntry[] = [
  { path: '/catalog/courses/:id/chapters/:chapterId', sidebarNav: 'course' },
  { path: '/catalog/courses/:id', sidebarNav: 'course' },
  { path: '/catalog' },
];

describe('Класс меню по адресу', () => {
  it('берёт признак строки, чей путь совпал', () => {
    expect(sidebarNavOf(ENTRIES, (pattern) => pattern === '/catalog/courses/:id')).toBe('course');
  });

  it('у поверхности без признака меню обычное', () => {
    
    expect(sidebarNavOf(ENTRIES, (pattern) => pattern === '/catalog')).toBeNull();
  });

  it('при нескольких совпадениях побеждает первая строка таблицы', () => {
    expect(sidebarNavOf(ENTRIES, () => true)).toBe('course');
  });

  it('адрес без строки в таблице (404, 403) — разделы продукта', () => {
    expect(sidebarNavOf(ENTRIES, () => false)).toBeNull();
  });
});
