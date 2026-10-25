import {
  BookOpen,
  Crown,
  Flag,
  Flame,
  Shuffle,
  Sword,
  Target,
  TrendUp,
  type Icon as PhosphorIcon,
} from '@phosphor-icons/react';
import type { PuzzleAngle } from '@/api/puzzles';
import type { PuzzleMixStrategy } from '@/api/profile';
import { ROUTES } from '@/routes';
import { STR } from '@/ui/strings';


const THEME_NAMES = new Map<string, string>(Object.entries(STR.puzzles.themeNames));
const OPENING_NAMES = new Map<string, string>(Object.entries(STR.puzzles.openingNames));


export function themeLabel(token: string): string {
  return THEME_NAMES.get(token) ?? token;
}


export function openingLabel(token: string): string {
  return OPENING_NAMES.get(token) ?? token.replace(/_/g, ' ');
}


export const PUZZLE_ANGLES: readonly PuzzleAngle[] = ['mix', 'endgame'];


export interface PuzzleHubEntry {
  
  id: 'mix' | 'mixWeakest' | 'endgame';
  href: string;
  label: string;
  hint: string;
  icon: PhosphorIcon;
  
  angle: PuzzleAngle;
  
  strategy?: PuzzleMixStrategy;
}


export const AUTO_NEXT_MS = 900;


export const PUZZLE_ANGLE_ICONS: Record<PuzzleAngle, PhosphorIcon> = {
  mix: Shuffle,
  endgame: Flag,
};


export const PUZZLE_GROUP_ICONS: Record<'theme' | 'opening', PhosphorIcon> = {
  theme: Target,
  opening: BookOpen,
};


export const PUZZLE_HUB_ENTRIES: readonly PuzzleHubEntry[] = [
  {
    id: 'mix',
    href: puzzleRunHref('mix'),
    label: STR.puzzles.mixEntries.roundRobin.label,
    hint: STR.puzzles.mixEntries.roundRobin.hint,
    icon: PUZZLE_ANGLE_ICONS.mix,
    angle: 'mix',
    strategy: 'ROUND_ROBIN',
  },
  {
    id: 'mixWeakest',
    href: puzzleRunHref('mix'),
    label: STR.puzzles.mixEntries.weakest.label,
    hint: STR.puzzles.mixEntries.weakest.hint,
    icon: PUZZLE_GROUP_ICONS.theme,
    angle: 'mix',
    strategy: 'WEAKEST',
  },
  {
    id: 'endgame',
    href: puzzleRunHref('endgame'),
    label: STR.puzzles.angleLabels.endgame,
    hint: STR.puzzles.angleHints.endgame,
    icon: PUZZLE_ANGLE_ICONS.endgame,
    angle: 'endgame',
  },
];


export const PUZZLE_SECTION_ICONS: Record<'recommend' | 'frequent', PhosphorIcon> = {
  recommend: TrendUp,
  frequent: Flame,
};


const MATE_THEMES =
  /^(mateIn\d|backRankMate|smotheredMate|anastasiaMate|arabianMate|bodenMate|dovetailMate|hookMate|doubleBishopMate|damianoMate|grecoMate|killBoxMate|morphyMate|operaMate|pillsburryMate|vukovicMate)$/;


const ENDGAME_THEMES = /endgame$/i;


const TACTIC_THEMES = new Set([
  'fork',
  'pin',
  'skewer',
  'discoveredAttack',
  'doubleCheck',
  'xRayAttack',
  'hangingPiece',
  'trappedPiece',
  'capturingDefender',
  'deflection',
  'attraction',
  'clearance',
  'interference',
  'overloadedPiece',
  'sacrifice',
  'promotion',
  'underPromotion',
  'quietMove',
  'zugzwang',
  'advancedPawn',
  'enPassant',
  'intermezzo',
  'exposedKing',
  'kingsideAttack',
  'queensideAttack',
  'attackingF2F7',
]);


export function themeIcon(token: string): PhosphorIcon {
  if (MATE_THEMES.test(token)) return Crown;
  if (ENDGAME_THEMES.test(token)) return Flag;
  if (TACTIC_THEMES.has(token)) return Sword;
  return Target;
}


export const PUZZLES_HUB_HREF = ROUTES.trainPuzzles;


export const PUZZLES_CATALOG_HREF = ROUTES.puzzlesCatalog;


export const PUZZLE_RECOMMENDATIONS_TITLE_ID = 'puzzles-recommendations-title';
export const PUZZLE_FREQUENT_TITLE_ID = 'puzzles-frequent-title';


export const PUZZLE_CATALOG_TITLE_ID = 'puzzles-catalog-title';


export const PUZZLE_CATALOG_SEARCH_ID = 'puzzles-catalog-search';


export const PUZZLE_ANGLE_TAGS: Partial<Record<PuzzleAngle, string>> = { endgame: 'endgame' };


export const PUZZLE_TASK_FORMS = {
  one: STR.puzzles.tasksOne,
  few: STR.puzzles.tasksFew,
  many: STR.puzzles.tasksMany,
};


export const PUZZLE_GAME_FORMS = STR.puzzles.gameForms;


export function parsePuzzleAngle(value: string | undefined): PuzzleAngle | null {
  if (!value) return null;
  const lower = value.toLowerCase();
  return (PUZZLE_ANGLES as readonly string[]).includes(lower) ? (lower as PuzzleAngle) : null;
}


export type PuzzlePool =
  | { kind: 'angle'; angle: PuzzleAngle }
  | { kind: 'theme'; token: string }
  | { kind: 'opening'; token: string };


export const DEFAULT_PUZZLE_POOL: PuzzlePool = { kind: 'angle', angle: PUZZLE_ANGLES[0]! };


export const PUZZLE_THEME_PREFIX = 't-';
export const PUZZLE_OPENING_PREFIX = 'o-';


export function parsePuzzlePool(segment: string | undefined): PuzzlePool | null {
  if (!segment) return null;
  const angle = parsePuzzleAngle(segment);
  if (angle) return { kind: 'angle', angle };

  for (const [prefix, kind] of [
    [PUZZLE_THEME_PREFIX, 'theme'],
    [PUZZLE_OPENING_PREFIX, 'opening'],
  ] as const) {
    if (!segment.startsWith(prefix)) continue;
    
    const token = decodeURIComponent(segment.slice(prefix.length));
    return token ? { kind, token } : null;
  }

  return null;
}


export function poolKey(pool: PuzzlePool): string {
  if (pool.kind === 'angle') return pool.angle;
  return `${pool.kind === 'theme' ? 't' : 'o'}:${pool.token}`;
}


export function puzzleRunHref(pool: PuzzlePool | PuzzleAngle): string {
  const segment =
    typeof pool === 'string'
      ? pool
      : pool.kind === 'angle'
        ? pool.angle
        : pool.kind === 'theme'
          ? `${PUZZLE_THEME_PREFIX}${encodeURIComponent(pool.token)}`
          : `${PUZZLE_OPENING_PREFIX}${encodeURIComponent(pool.token)}`;
  return ROUTES.puzzlesRun.replace(':angle', segment);
}


export function poolRequest(pool: PuzzlePool): {
  angle: PuzzleAngle;
  filter: { theme?: string; opening?: string };
} {
  if (pool.kind === 'angle') return { angle: pool.angle, filter: {} };
  return pool.kind === 'theme'
    ? { angle: 'mix', filter: { theme: pool.token } }
    : { angle: 'mix', filter: { opening: pool.token } };
}


export function poolLabel(poolKeyValue: string): string {
  const parts = poolKeyValue.split('|').map((part) => part.trim());
  return parts
    .map((part) => {
      const angle = parsePuzzleAngle(part);
      if (angle) return STR.puzzles.angleLabels[angle];
      if (part.startsWith('t:')) return themeLabel(part.slice(2));
      if (part.startsWith('o:')) return openingLabel(part.slice(2));
      return part;
    })
    .join(' · ');
}


export function formatRatingDelta(delta: number | null | undefined): string {
  if (!delta) return '0';
  return delta > 0 ? `+${delta}` : `\u2212${Math.abs(delta)}`;
}
