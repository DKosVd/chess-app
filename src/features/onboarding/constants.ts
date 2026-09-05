


export const TIME_BUDGETS = ['M20_30', 'M30_45', 'M45_60', 'M60_90', 'M90_PLUS'] as const;
export type TimeBudget = (typeof TIME_BUDGETS)[number];


export const RATING_SOURCES = ['self', 'chesscom', 'lichess'] as const;
export type RatingSource = (typeof RATING_SOURCES)[number];


export const RATING_MIN = 400;
export const RATING_MAX = 3000;


export const GOAL_PRESETS = ['rating', 'shape', 'tournament', 'maintain'] as const;
export type GoalPreset = (typeof GOAL_PRESETS)[number];


export const GOAL_CUSTOM = 'custom';
