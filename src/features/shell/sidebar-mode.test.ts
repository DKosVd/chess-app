import { describe, expect, it } from 'vitest';
import {
  openByChrome,
  readStoredOpen,
  SIDEBAR_CLOSED_VALUE,
  SIDEBAR_OPEN_VALUE,
  storedOpenValue,
} from './sidebar-mode';


describe('Раскрытость меню', () => {
  it('на игровой странице свёрнуто, на обычной раскрыто', () => {
    expect(openByChrome('board')).toBe(false);
    expect(openByChrome('default')).toBe(true);
  });

  it('выбор пользователя читается из хранилища', () => {
    expect(readStoredOpen(SIDEBAR_OPEN_VALUE)).toBe(true);
    expect(readStoredOpen(SIDEBAR_CLOSED_VALUE)).toBe(false);
  });

  it('мусор в хранилище и пустое значение дают умолчание продукта', () => {
    expect(readStoredOpen(null)).toBe(true);
    expect(readStoredOpen('OPEN')).toBe(true);
    expect(readStoredOpen('{}')).toBe(true);
  });

  it('значение для записи читаемо глазами', () => {
    expect(storedOpenValue(true)).toBe(SIDEBAR_OPEN_VALUE);
    expect(storedOpenValue(false)).toBe(SIDEBAR_CLOSED_VALUE);
  });
});
