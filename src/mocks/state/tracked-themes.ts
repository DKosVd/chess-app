import type { ThemeRating } from '@/api/profile';




export const TRACKED_THEMES_MAX = 12;


export const EDITORIAL_THEMES: readonly ThemeRating[] = [
  {
    themeId: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa1',
    code: 'FORK',
    name: 'Вилки',
    rating: 1500,
    deviation: 350,
    volatility: 0.06,
    games: 0,
  },
  {
    themeId: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa2',
    code: 'PIN',
    name: 'Связки',
    rating: 1500,
    deviation: 350,
    volatility: 0.06,
    games: 0,
  },
  {
    themeId: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa3',
    code: 'MATE_IN_2',
    name: 'Мат в два хода',
    rating: 1500,
    deviation: 350,
    volatility: 0.06,
    games: 0,
  },
  {
    themeId: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa4',
    code: 'ENDGAME',
    name: 'Эндшпиль',
    rating: 1500,
    deviation: 350,
    volatility: 0.06,
    games: 0,
  },
  {
    themeId: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa5',
    code: 'OPENING',
    name: 'Дебютные ловушки',
    rating: 1500,
    deviation: 350,
    volatility: 0.06,
    games: 0,
  },
];


const tracked = new Map<string, string[]>();


export function trackedThemeIds(userId: string): string[] {
  return [...(tracked.get(userId) ?? [])];
}


export function setTrackedThemes(userId: string, themeIds: readonly string[]): string[] {
  const wanted = new Set(themeIds);
  const next = EDITORIAL_THEMES.filter((theme) => wanted.has(theme.themeId))
    .map((theme) => theme.themeId)
    .slice(0, TRACKED_THEMES_MAX);
  tracked.set(userId, next);
  return [...next];
}


export function resetTrackedThemeState(): void {
  tracked.clear();
}
