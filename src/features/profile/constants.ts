import type { ThemeRating } from '@/api/profile';


export const TRACKED_THEMES_MAX = 12;


export function toggleTrackedTheme(
  current: readonly string[],
  themeId: string,
  all: readonly ThemeRating[],
): string[] | null {
  const selected = new Set(current);
  if (selected.has(themeId)) {
    selected.delete(themeId);
  } else {
    if (selected.size >= TRACKED_THEMES_MAX) return null;
    selected.add(themeId);
  }
  return all.filter((theme) => selected.has(theme.themeId)).map((theme) => theme.themeId);
}
