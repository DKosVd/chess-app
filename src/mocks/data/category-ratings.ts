import { PROGRESS_CATEGORIES, type ProgressCategory } from '@/api/progress';
import type { CategoryRating } from '@/api/profile';




const CATEGORY_OFFSETS: Record<ProgressCategory, number> = {
  TACTICS: 60,
  CALCULATION: -20,
  STRATEGY: 10,
  DEFENSE: -70,
  ENDGAME: -140,
};


const CATEGORY_GAMES: Record<ProgressCategory, number> = {
  TACTICS: 18,
  CALCULATION: 9,
  STRATEGY: 6,
  DEFENSE: 4,
  ENDGAME: 2,
};


export function categoryRatingOf(category: ProgressCategory, trainingRating: number): number {
  return Math.round(trainingRating) + CATEGORY_OFFSETS[category];
}


export function categoryRatingsOf(trainingRating: number): CategoryRating[] {
  return PROGRESS_CATEGORIES.map((category) => ({
    category,
    rating: categoryRatingOf(category, trainingRating),
    deviation: 350,
    volatility: 0.06,
    games: CATEGORY_GAMES[category],
  }));
}
