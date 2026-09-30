import type { PuzzleCatalogEntry } from '@/api/puzzles';
import type { PuzzleTagRating } from '@/api/profile';




export const WEAK_THEMES_LIMIT = 3;


export const WEAK_THEME_MIN_GAMES = 5;


export const FREQUENT_THEMES_LIMIT = 8;


export interface WeakTheme {
  
  tag: string;
  
  rating: number;
  
  games: number;
  
  deficit: number;
}


export function weakThemes(
  tags: readonly PuzzleTagRating[] | undefined,
  overall: number | null | undefined,
  limit: number = WEAK_THEMES_LIMIT,
): WeakTheme[] {
  if (overall == null) return [];

  return (tags ?? [])
    .filter(
      (row) => row.kind === 'theme' && row.games >= WEAK_THEME_MIN_GAMES && row.rating < overall,
    )
    .map((row) => ({
      tag: row.tag,
      rating: row.rating,
      games: row.games,
      deficit: overall - row.rating,
    }))
    .sort((a, b) => b.deficit - a.deficit || b.games - a.games || a.tag.localeCompare(b.tag))
    .slice(0, limit);
}


export function frequentThemes(
  entries: readonly PuzzleCatalogEntry[],
  limit: number = FREQUENT_THEMES_LIMIT,
  exclude: readonly string[] = [],
): PuzzleCatalogEntry[] {
  const skip = new Set(exclude);
  return [...entries]
    .filter((entry) => !skip.has(entry.key))
    .sort((a, b) => b.count - a.count || a.key.localeCompare(b.key))
    .slice(0, limit);
}


export function catalogSize(
  catalog: { themes: readonly unknown[]; openings: readonly unknown[] } | undefined,
): number {
  return (catalog?.themes.length ?? 0) + (catalog?.openings.length ?? 0);
}
