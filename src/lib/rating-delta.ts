
export type RatingDeltaSign = 'good' | 'miss' | 'flat';


export function ratingDeltaSign(delta: number | null | undefined): RatingDeltaSign {
  if (delta == null || delta === 0) return 'flat';
  return delta > 0 ? 'good' : 'miss';
}


export function formatDelta(delta: number): string {
  const rounded = Math.round(delta);
  if (rounded === 0) return '0';
  return rounded > 0 ? `+${rounded}` : `−${Math.abs(rounded)}`;
}


export function formatRating(rating: number): string {
  return String(Math.round(rating));
}


export const RATING_DELTA_TONE_CLASS: Record<RatingDeltaSign, string> = {
  good: 'text-good-text',
  miss: 'text-miss-text',
  flat: 'text-ink-3',
};
