import { STORM_DRILL_KINDS, type DrillKind, type DrillMode } from '@/api/drills';
import { ROUTES } from '@/routes';




export const IMPLEMENTED_DRILL_KINDS: DrillKind[] = ['STORM', 'QUIET', 'EVAL', 'GUESS'];


export const DRILL_KINDS: DrillKind[] = ['STORM', 'QUIET', 'EVAL', 'GUESS'];


export const MOVE_DRILL_KINDS: DrillKind[] = ['STORM', 'QUIET'];


export const EVAL_DRILL_KIND: DrillKind = 'EVAL';


export type EvalCategoryId =
  | 'losing'
  | 'bigOpp'
  | 'slightOpp'
  | 'equal'
  | 'slight'
  | 'bigEdge'
  | 'winning';


export interface EvalCategory {
  id: EvalCategoryId;
  
  symbol: string;
  min: number;
  max: number;
  
  rangeLabel: string;
  
  side: 'mover' | 'opponent' | 'equal';
  
  degree: 'winning' | 'big' | 'slight' | 'equal';
}


export const EVAL_CATEGORIES: EvalCategory[] = [
  {
    id: 'losing',
    symbol: '-+',
    min: Number.NEGATIVE_INFINITY,
    max: -201,
    rangeLabel: '< −2.00',
    side: 'opponent',
    degree: 'winning',
  },
  {
    id: 'bigOpp',
    symbol: '∓',
    min: -200,
    max: -91,
    rangeLabel: '−2.00…−0.91',
    side: 'opponent',
    degree: 'big',
  },
  {
    id: 'slightOpp',
    symbol: '⩱',
    min: -90,
    max: -36,
    rangeLabel: '−0.90…−0.36',
    side: 'opponent',
    degree: 'slight',
  },
  {
    id: 'equal',
    symbol: '=',
    min: -35,
    max: 35,
    rangeLabel: '−0.35…+0.35',
    side: 'equal',
    degree: 'equal',
  },
  {
    id: 'slight',
    symbol: '⩲',
    min: 36,
    max: 90,
    rangeLabel: '+0.36…+0.90',
    side: 'mover',
    degree: 'slight',
  },
  {
    id: 'bigEdge',
    symbol: '±',
    min: 91,
    max: 200,
    rangeLabel: '+0.91…+2.00',
    side: 'mover',
    degree: 'big',
  },
  {
    id: 'winning',
    symbol: '+-',
    min: 201,
    max: Number.POSITIVE_INFINITY,
    rangeLabel: '> +2.00',
    side: 'mover',
    degree: 'winning',
  },
];


export const EVAL_SCORE_BY_DISTANCE = [1, 0.5, 0.1] as const;


export const EVAL_MIN_SCORE = 0;


export const GUESS_GOOD_THRESHOLD_CP = 30;


export const GUESS_DRILL_KIND: DrillKind = 'GUESS';


export const STORM_REVIEW_MS = 1500;


export const DEFAULT_DRILL_MODE: DrillMode = 'single';


export const IMPLEMENTED_DRILL_MODES: DrillMode[] = ['single', 'storm'];


export function canStorm(kind: DrillKind): boolean {
  return STORM_DRILL_KINDS.includes(kind);
}


export const DRILL_QUERY_PARAM = 'drill';
export const DRILL_MODE_QUERY_PARAM = 'drillMode';


export function drillHref(kind: DrillKind, mode: DrillMode): string {
  const params = new URLSearchParams({
    [DRILL_QUERY_PARAM]: kind,
    [DRILL_MODE_QUERY_PARAM]: mode,
  });
  return `${ROUTES.trainingRoom}?${params.toString()}`;
}


export function parseDrillParams(search: string): { kind: DrillKind; mode: DrillMode } | null {
  const params = new URLSearchParams(search);
  const kind = params.get(DRILL_QUERY_PARAM);
  if (!kind || !(DRILL_KINDS as readonly string[]).includes(kind)) return null;
  const drillKind = kind as DrillKind;
  const rawMode = params.get(DRILL_MODE_QUERY_PARAM);
  
  const stormReady = canStorm(drillKind) && IMPLEMENTED_DRILL_MODES.includes('storm');
  const mode: DrillMode = rawMode === 'storm' && stormReady ? 'storm' : 'single';
  return { kind: drillKind, mode };
}
