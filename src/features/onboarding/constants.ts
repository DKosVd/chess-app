


export const TIME_BUDGETS = ['M20_30', 'M30_45', 'M45_60', 'M60_90', 'M90_PLUS'] as const;
export type TimeBudget = (typeof TIME_BUDGETS)[number];


export const RATING_MIN = 400;
export const RATING_MAX = 3000;
