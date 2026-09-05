import type { TrainingCategory } from '@/api/session';


export const TRAINING_CATEGORIES: TrainingCategory[] = [
  'TACTICS',
  'CALCULATION',
  'STRATEGY',
  'DEFENSE',
  'ENDGAME',
];


export const FREE_TRAINING_CATEGORIES: TrainingCategory[] = ['TACTICS', 'ENDGAME'];


export const DEFAULT_SESSION_VOLUME = 10;


export const SESSION_VOLUMES = [5, 10, 20] as const;
