import type { QuestCode, ShopCategory } from '@/api/gamification';
import { ROUTES } from '@/routes';


export const QUEST_KEY: Record<QuestCode, string> = {
  PLAN: 'plan',
  MASTER: 'master',
  CHALLENGE: 'challenge',
  LICHESS: 'lichess',
  BOTS: 'bots',
  IDEA: 'idea',
  ANALYSIS: 'analysis',
  STUDIO: 'studio',
  ROTATION: 'rotation',
};


export const QUEST_HREF: Record<QuestCode, string> = {
  PLAN: ROUTES.home,
  MASTER: ROUTES.trainMasterMoves,
  CHALLENGE: ROUTES.challenge,
  LICHESS: ROUTES.trainPuzzles,
  BOTS: ROUTES.playground,
  IDEA: ROUTES.catalog,
  ANALYSIS: ROUTES.gameReview,
  STUDIO: ROUTES.studies,
  ROTATION: ROUTES.trainDrills,
};

export const MAX_LEVEL = 100;

export const CLOSE_ACHIEVEMENT_RATIO = 0.7;

export const RESULT_ACHIEVEMENTS_LIMIT = 3;

export const TOAST_DURATION_MS = 5000;

export const SHOP_CATEGORIES: readonly ShopCategory[] = [
  'pieces',
  'boards',
  'backgrounds',
  'frames',
  'courses',
];
