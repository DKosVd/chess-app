import { describe, expect, it } from 'vitest';
import { chromeOf, DEFAULT_CHROME, type ChromeEntry } from '@/features/shell/utils/chrome';




const ENTRIES: readonly ChromeEntry[] = [
  { path: '/board/one', chrome: 'board' },
  { path: '/board' },
  { path: '/plain' },
];


function matchesPrefix(path: string): (pattern: string) => boolean {
  return (pattern) => pattern.startsWith(path);
}

describe('Класс поверхности по адресу', () => {
  it('берёт класс строки, чей путь совпал', () => {
    expect(chromeOf(ENTRIES, matchesPrefix('/plain'))).toBe('default');
    expect(chromeOf(ENTRIES, matchesPrefix('/board/one'))).toBe('board');
  });

  it('у строки без класса поверхность обычная', () => {
    expect(chromeOf([{ path: '/plain' }], matchesPrefix('/plain'))).toBe(DEFAULT_CHROME);
  });

  it('при нескольких совпадениях побеждает первая строка таблицы', () => {
    
    expect(chromeOf(ENTRIES, () => true)).toBe('board');
  });

  it('адрес без строки в таблице (404, 403) — обычная поверхность', () => {
    expect(chromeOf(ENTRIES, () => false)).toBe(DEFAULT_CHROME);
  });
});
