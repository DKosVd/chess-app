import type { PuzzleTagRating } from '@/api/profile';
import { openingLabel, themeLabel } from './constants';




export interface CategoryRating {
  rating: number;
  
  deviation: number;
  games: number;
}


export function categoryRatingOf(
  tags: readonly PuzzleTagRating[] | undefined,
  kind: string | null | undefined,
  tag: string | null | undefined,
): CategoryRating | null {
  if (!tag) return null;
  const rows = tags ?? [];
  const row = kind ? rows.find((item) => item.kind === kind && item.tag === tag) : undefined;
  const found = row ?? rows.find((item) => item.tag === tag);
  if (!found || found.games <= 0) return null;
  return { rating: found.rating, deviation: found.deviation, games: found.games };
}


export function categoryNameOf(kind: string | null | undefined, tag: string): string {
  return kind === 'opening' ? openingLabel(tag) : themeLabel(tag);
}


export interface PuzzleRatingsView {
  
  overall: number | null;
  
  category: { name: string; rating: CategoryRating | null } | null;
}


export function puzzleRatingsView(
  tags: readonly PuzzleTagRating[] | undefined,
  overall: number | null | undefined,
  kind: string | null | undefined,
  tag: string | null | undefined,
): PuzzleRatingsView {
  return {
    overall: overall ?? null,
    category: tag
      ? { name: categoryNameOf(kind, tag), rating: categoryRatingOf(tags, kind, tag) }
      : null,
  };
}


export interface RatingChange {
  
  before: number;
  after: number;
  
  delta: number;
}


export function ratingChangeOf(
  after: number | null | undefined,
  delta: number | null | undefined,
): RatingChange | null {
  if (after == null || delta == null || delta === 0) return null;
  return { before: after - delta, after, delta };
}


export type RatingDeltaSign = 'good' | 'miss' | 'flat';


export function ratingDeltaSign(delta: number | null | undefined): RatingDeltaSign {
  if (delta == null || delta === 0) return 'flat';
  return delta > 0 ? 'good' : 'miss';
}
