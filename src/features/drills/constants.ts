import {
  DRILL_COLOR_PARAM,
  DRILL_ECO_PARAM,
  DRILL_FEN_PARAM,
  DRILL_OPENING_PARAM,
  DRILL_OPPONENT_PARAM,
  DRILL_PGN_PARAM,
  DRILL_PLAYER_PARAM,
  DRILL_QUERY_PARAM,
  DRILL_RESULT_PARAM,
  STORM_DRILL_KINDS,
  drillKindPath,
  type DrillColor,
  type DrillFilter,
  type DrillKind,
  type DrillMode,
  type DrillResult,
} from '@/api/drills';
import { normalizeFen } from '@/features/board/utils/chess-utils';
import { MOVE_QUALITY_GOOD_MAX_CP, type MoveQualityId } from '@/lib/move-quality';
import { ROUTES } from '@/routes';
import { STR } from '@/ui/strings';
import { Crown, Eye, Feather, Gauge, type LucideIcon } from 'lucide-react';




export const IMPLEMENTED_DRILL_KINDS: DrillKind[] = ['INTUITION', 'QUIET', 'EVAL', 'GUESS'];


export const HUB_DRILL_KINDS: DrillKind[] = ['INTUITION', 'QUIET', 'EVAL'];


export const DRILL_KIND_ICONS: Record<DrillKind, LucideIcon> = {
  INTUITION: Eye,
  QUIET: Feather,
  EVAL: Gauge,
  GUESS: Crown,
};


export const EDITORIAL_DRILL_KINDS: ReadonlySet<DrillKind> = new Set<DrillKind>(['GUESS']);


export const DRILL_KINDS: DrillKind[] = ['INTUITION', 'QUIET', 'EVAL', 'GUESS'];


export const MOVE_DRILL_KINDS: DrillKind[] = ['INTUITION', 'QUIET'];


export const EVAL_DRILL_KIND: DrillKind = 'EVAL';


export type EvalAnswerMode = 'buttons' | 'slider';


export const EVAL_SLIDER_PA = { min: -2, max: 2, step: 0.05 } as const;


export const EVAL_INPUT_MAX_PA = 99;


export const EVAL_MODE_STORAGE_KEY = 'ctp.drillEvalMode.v1';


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


export const GUESS_GOOD_THRESHOLD_CP = MOVE_QUALITY_GOOD_MAX_CP;


export const GUESS_DRILL_KIND: DrillKind = 'GUESS';


export const GUESS_RATING_BASE = 3100;

export const GUESS_RATING_DECAY = 0.01;

export const GUESS_RATING_ELO_STEP = 8;

export const GUESS_RATING_MIN = 200;
export const GUESS_RATING_MAX = 3000;

export const GUESS_ACPL_FALLBACK = 100;




export const GUESS_ANALYZE_BUDGET_MS = 6000;

export const GUESS_BEAT_MS = 500;

export const GUESS_DECIDED_CP = 500;

export const GUESS_SHARED_MISTAKE_IDS: readonly MoveQualityId[] = ['mistake', 'blunder'];


export const GUESS_ACPL_ADVANTAGE_STEPS = [
  { min: 500, factor: 0.2 },
  { min: 300, factor: 0.4 },
  { min: 150, factor: 0.6 },
  { min: 50, factor: 0.8 },
] as const;


export const STORM_REVIEW_MS = 1500;


export const STORM_TIME_LIMIT_SECONDS: Partial<Record<DrillKind, number>> = {
  INTUITION: 180,
};


export function stormTimeLimitSeconds(kind: DrillKind): number | null {
  return STORM_TIME_LIMIT_SECONDS[kind] ?? null;
}


export const VERDICT_BUDGET_MS = 5000;


export const CANDIDATES_BUDGET_MS = 10_000;


export const DEFAULT_DRILL_MODE: DrillMode = 'single';


export const IMPLEMENTED_DRILL_MODES: DrillMode[] = ['single', 'storm'];


export function canStorm(kind: DrillKind): boolean {
  return STORM_DRILL_KINDS.includes(kind);
}


export const DRILL_MODE_QUERY_PARAM = 'drillMode';


export function blankToUndefined(value: string | null | undefined): string | undefined {
  const trimmed = value?.trim();
  return trimmed ? trimmed : undefined;
}


export const DRILL_FILTER_MAX_LENGTH = 60;


export const DRILL_ECO_INPUT_MAX_LENGTH = 40;


export function normalizeDrillQuery(value: string | null | undefined): string | undefined {
  const normalized = blankToUndefined(value?.replace(/\s+/g, ' '));
  if (!normalized) return undefined;
  return normalized.slice(0, DRILL_FILTER_MAX_LENGTH).trim() || undefined;
}


export function hasDrillFilter(filter: DrillFilter): boolean {
  return Boolean(
    filter.color ||
    filter.q ||
    filter.eco ||
    filter.opening ||
    filter.player ||
    filter.opponent ||
    filter.result ||
    filter.fen,
  );
}


export function normalizeDrillColor(value: string | null | undefined): DrillColor | undefined {
  const normalized = value?.trim().toLowerCase();
  return normalized === 'w' || normalized === 'b' ? normalized : undefined;
}


export function normalizeDrillEco(value: string | null | undefined): string | undefined {
  const compact = blankToUndefined(value?.replace(/\s+/g, '').toUpperCase());
  if (!compact) return undefined;
  const match = /^([A-E])(\d{2})$/.exec(compact);
  return match ? `${match[1]}${match[2]}` : undefined;
}


export function normalizeDrillPlayer(value: string | null | undefined): string | undefined {
  const normalized = blankToUndefined(value?.replace(/\s+/g, ' '));
  if (!normalized) return undefined;
  return normalized.slice(0, DRILL_FILTER_MAX_LENGTH).trim() || undefined;
}


export function normalizeDrillOpening(value: string | null | undefined): string | undefined {
  const normalized = blankToUndefined(value?.replace(/\s+/g, ' '));
  if (!normalized) return undefined;
  return normalized.slice(0, DRILL_FILTER_MAX_LENGTH).trim() || undefined;
}


export function normalizeDrillOpponent(value: string | null | undefined): string | undefined {
  return normalizeDrillPlayer(value);
}


export function normalizeDrillResult(value: string | null | undefined): DrillResult | undefined {
  const normalized = value?.trim().toUpperCase();
  return normalized === 'WIN' || normalized === 'LOSS' || normalized === 'DRAW'
    ? normalized
    : undefined;
}


export function normalizeDrillFen(value: string | null | undefined): string | undefined {
  const trimmed = blankToUndefined(value);
  return trimmed ? (normalizeFen(trimmed) ?? undefined) : undefined;
}


export function parseDrillFilter(search: string): DrillFilter {
  const params = new URLSearchParams(search);
  const q = normalizeDrillQuery(params.get(DRILL_QUERY_PARAM));
  const eco = normalizeDrillEco(params.get(DRILL_ECO_PARAM));
  const opening = normalizeDrillOpening(params.get(DRILL_OPENING_PARAM));
  const player = normalizeDrillPlayer(params.get(DRILL_PLAYER_PARAM));
  const opponent = normalizeDrillOpponent(params.get(DRILL_OPPONENT_PARAM));
  const result = normalizeDrillResult(params.get(DRILL_RESULT_PARAM));
  const fen = normalizeDrillFen(params.get(DRILL_FEN_PARAM));
  const color = normalizeDrillColor(params.get(DRILL_COLOR_PARAM));
  
  
  return {
    ...(q ? { q } : null),
    ...(eco ? { eco } : null),
    ...(opening ? { opening } : null),
    ...(player ? { player } : null),
    ...(opponent ? { opponent } : null),
    ...(result ? { result } : null),
    ...(fen ? { fen } : null),
    ...(color ? { color } : null),
  };
}


export function ecoFamilyLabel(eco: string): string {
  return STR.drills.ecoFamilies[eco as keyof typeof STR.drills.ecoFamilies] ?? eco;
}


export function drillFilterText(filter: DrillFilter): string {
  return [
    filter.color ? STR.drills.colorWords[filter.color] : undefined,
    filter.q,
    filter.eco ? ecoFamilyLabel(filter.eco) : undefined,
    filter.opening,
    filter.player,
    
    
    filter.opponent ? `${STR.drills.opponentWord}: ${filter.opponent}` : undefined,
    filter.result ? STR.drills.resultWords[filter.result] : undefined,
    
    filter.fen ? STR.drills.filterFenChip : undefined,
  ]
    .filter(Boolean)
    .join(' · ');
}


export const DRILL_SETUP_PARAM = 'setup';


export function drillSetupHref(kind: DrillKind): string {
  return `${drillRunHref(kind, DEFAULT_DRILL_MODE)}&${DRILL_SETUP_PARAM}=1`;
}


export function hasDrillSetup(search: string): boolean {
  return new URLSearchParams(search).get(DRILL_SETUP_PARAM) === '1';
}


export function drillRunHref(
  kind: DrillKind,
  mode: DrillMode,
  filter: DrillFilter = {},
  
  base: string = ROUTES.drillRun,
  
  pgn?: string,
): string {
  const params = new URLSearchParams({ [DRILL_MODE_QUERY_PARAM]: mode });
  
  const color = normalizeDrillColor(filter.color);
  if (color) params.set(DRILL_COLOR_PARAM, color);
  
  
  const query = normalizeDrillQuery(filter.q);
  if (query) params.set(DRILL_QUERY_PARAM, query);
  const eco = normalizeDrillEco(filter.eco);
  if (eco) params.set(DRILL_ECO_PARAM, eco);
  const opening = normalizeDrillOpening(filter.opening);
  if (opening) params.set(DRILL_OPENING_PARAM, opening);
  const player = normalizeDrillPlayer(filter.player);
  if (player) params.set(DRILL_PLAYER_PARAM, player);
  const opponent = normalizeDrillOpponent(filter.opponent);
  if (opponent) params.set(DRILL_OPPONENT_PARAM, opponent);
  const result = normalizeDrillResult(filter.result);
  if (result) params.set(DRILL_RESULT_PARAM, result);
  const fen = normalizeDrillFen(filter.fen);
  if (fen) params.set(DRILL_FEN_PARAM, fen);
  
  const game = pgn?.trim();
  if (game) params.set(DRILL_PGN_PARAM, game);
  return `${base.replace(':kind', drillKindPath(kind))}?${params.toString()}`;
}


export function parseDrillPgn(search: string): string {
  return (new URLSearchParams(search).get(DRILL_PGN_PARAM) ?? '').trim();
}


export function drillHub(kind: DrillKind): { href: string; label: string } {
  return kind === GUESS_DRILL_KIND
    ? { href: ROUTES.trainMasterMoves, label: STR.drills.backToMasterMoves }
    : { href: ROUTES.trainDrills, label: STR.drills.backToHub };
}


export function masterMovesHref(
  filter: DrillFilter = {},
  mode: DrillMode = DEFAULT_DRILL_MODE,
  
  pgn?: string,
): string {
  return drillRunHref(GUESS_DRILL_KIND, mode, filter, ROUTES.trainMasterMoves, pgn);
}


export function parseDrillKind(value: string | undefined): DrillKind | null {
  if (!value) return null;
  const upper = value.toUpperCase();
  return (DRILL_KINDS as readonly string[]).includes(upper) ? (upper as DrillKind) : null;
}


export function parseDrillMode(kind: DrillKind, search: string): DrillMode {
  const raw = new URLSearchParams(search).get(DRILL_MODE_QUERY_PARAM);
  const stormReady = canStorm(kind) && IMPLEMENTED_DRILL_MODES.includes('storm');
  return raw === 'storm' && stormReady ? 'storm' : DEFAULT_DRILL_MODE;
}
