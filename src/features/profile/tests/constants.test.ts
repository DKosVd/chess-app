import { describe, expect, it } from 'vitest';
import type { ThemeRating } from '@/api/profile';
import { toggleTrackedTheme, TRACKED_THEMES_MAX } from '@/features/profile/constants';



const theme = (id: string): ThemeRating => ({
  themeId: id,
  code: id.toUpperCase(),
  name: `Тема ${id}`,
  rating: 1500,
  deviation: 350,
  volatility: 0.06,
  games: 0,
});

const THEMES: ThemeRating[] = [theme('a'), theme('b'), theme('c')];

describe('Отслеживаемые темы: переключение', () => {
  it('включает тему в порядке сида, а не нажатия', () => {
    
    const step1 = toggleTrackedTheme([], 'c', THEMES);
    const step2 = toggleTrackedTheme(step1 ?? [], 'a', THEMES);

    
    expect(step2).toEqual(['a', 'c']);
  });

  it('выключение снимает тему и всегда проходит', () => {
    expect(toggleTrackedTheme(['a', 'b'], 'a', THEMES)).toEqual(['b']);
    expect(toggleTrackedTheme(['a'], 'a', THEMES)).toEqual([]);
  });

  it('сверх предела включение не проходит (null), выключение — проходит', () => {
    
    const full = Array.from({ length: TRACKED_THEMES_MAX }, (_, i) => `t${i}`);
    const all = [...full.map(theme), theme('extra')];

    
    expect(toggleTrackedTheme(full, 'extra', all)).toBeNull();
    
    const freed = toggleTrackedTheme(full, 't0', all);
    expect(freed).toHaveLength(TRACKED_THEMES_MAX - 1);
    expect(toggleTrackedTheme(freed ?? [], 'extra', all)).toHaveLength(TRACKED_THEMES_MAX);
  });

  it('неизвестный id отбрасывается, а не попадает в выбор', () => {
    expect(toggleTrackedTheme(['ghost'], 'a', THEMES)).toEqual(['a']);
  });
});
