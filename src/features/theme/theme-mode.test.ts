import { describe, expect, it } from 'vitest';
import {
  isThemeChoice,
  nextThemeChoice,
  readStoredChoice,
  resolveTheme,
  THEME_CHOICES,
} from '@/features/theme/theme-mode';


describe('тема: выбор → применённая тема', () => {
  it('«как в системе» следует за настройкой железа', () => {
    expect(resolveTheme('system', true)).toBe('negative');
    expect(resolveTheme('system', false)).toBe('paper');
  });

  it('явный выбор пользователя перебивает системную настройку', () => {
    expect(resolveTheme('paper', true)).toBe('paper');
    expect(resolveTheme('negative', false)).toBe('negative');
  });
});

describe('тема: чтение сохранённого выбора', () => {
  it('незнакомое значение — «как в системе», а не ошибка', () => {
    expect(readStoredChoice(null)).toBe('system');
    expect(readStoredChoice('')).toBe('system');
    expect(readStoredChoice('sepia')).toBe('system');
  });

  it('свои положения читаются как есть', () => {
    expect(readStoredChoice('paper')).toBe('paper');
    expect(readStoredChoice('negative')).toBe('negative');
  });

  it('isThemeChoice отсекает всё постороннее', () => {
    expect(THEME_CHOICES.every(isThemeChoice)).toBe(true);
    expect(isThemeChoice('sepia')).toBe(false);
    expect(isThemeChoice(undefined)).toBe(false);
    expect(isThemeChoice(3)).toBe(false);
  });
});

describe('тема: обход положений', () => {
  it('идёт по кругу без пропусков', () => {
    expect(nextThemeChoice('system')).toBe('paper');
    expect(nextThemeChoice('paper')).toBe('negative');
    expect(nextThemeChoice('negative')).toBe('system');
  });
});
