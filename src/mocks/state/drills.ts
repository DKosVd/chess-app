import { ApiError } from '@/lib/api';
import { HTTP_STATUS } from '@/constants';
import type {
  DrillAttemptBody,
  DrillAttemptResponse,
  DrillColor,
  DrillFilter,
  DrillItem,
  DrillKind,
  DrillKindStats,
  DrillMode,
  DrillNextResponse,
  DrillPlayerSuggestion,
  DrillResult,
  DrillStormAttempt,
  DrillStormSubmitBody,
} from '@/api/drills';
import type { LeaderboardEntry } from '@/api/challenge';
import { DEMO_DRILLS } from '@/mocks/data/drills';
import { uuid } from '@/mocks/uuid';
import { parsePgn } from '@/lib/pgn';
import { normalizeFen } from '@/features/board/utils/chess-utils';



const DISPLAY_NAMES: Record<string, string> = {
  'dd6146ad-4344-4893-b123-a5051e15102b': 'Лайт Игрок',
  '0a0a0a0a-0a0a-40a0-80a0-0a0a0a0a0a0a': 'Pro Студент',
  '33333333-3333-4333-8333-333333333333': 'Свободный Игрок',
};


const SEED_INTUITION: Omit<LeaderboardEntry, 'rank'>[] = [
  {
    userId: 'bbbbbbbb-0000-4000-8000-000000000011',
    displayName: 'Алексей',
    correct: 27,
    errors: 3,
    timeSpentSeconds: 88,
  },
  {
    userId: 'bbbbbbbb-0000-4000-8000-000000000012',
    displayName: 'Марина',
    correct: 25,
    errors: 5,
    timeSpentSeconds: 112,
  },
  {
    userId: 'bbbbbbbb-0000-4000-8000-000000000013',
    displayName: 'Игорь',
    correct: 22,
    errors: 6,
    timeSpentSeconds: 79,
  },
  {
    userId: 'bbbbbbbb-0000-4000-8000-000000000014',
    displayName: 'Ольга',
    correct: 18,
    errors: 9,
    timeSpentSeconds: 130,
  },
];


const seenByUser: Record<string, Set<string>> = {};

interface StormEntry {
  date: string;
  correct: number;
  errors: number;
  timeSpentSeconds: number;
  runId: string | null;
  finishedAt: string;
}


const stormByUser: Record<string, Partial<Record<DrillKind, StormEntry>>> = {};


interface KindTally {
  attempted: number;
  correct: number;
}


const talliesByUser: Record<string, Partial<Record<DrillKind, KindTally>>> = {};


export function resetDrillState(): void {
  for (const key of Object.keys(seenByUser)) delete seenByUser[key];
  for (const key of Object.keys(stormByUser)) delete stormByUser[key];
  for (const key of Object.keys(talliesByUser)) delete talliesByUser[key];
}

const ALL_KINDS: readonly DrillKind[] = ['EVAL', 'GUESS', 'QUIET', 'INTUITION'];


function percentCorrect(tally: KindTally): number {
  return tally.attempted === 0 ? 0 : Math.round((tally.correct / tally.attempted) * 100);
}


export function drillStats(userId: string): DrillKindStats[] {
  const forUser = talliesByUser[userId] ?? {};
  return ALL_KINDS.map((kind) => {
    const tally = forUser[kind] ?? { attempted: 0, correct: 0 };
    return { kind, ...tally, percentCorrect: percentCorrect(tally) };
  });
}


function attemptScore(body: DrillAttemptBody): number | null {
  if (Object.keys(body).length === 0) return null;
  if ('score' in body) return body.score;
  if ('correct' in body) return body.correct ? 1 : 0;
  if (
    body.movesPlayed === 0 &&
    body.yourGoodMoves === 0 &&
    body.playerGoodMoves === 0 &&
    body.sameMoves === 0
  ) {
    return null;
  }
  return body.movesPlayed > 0 ? body.yourGoodMoves / body.movesPlayed : 0;
}


function bumpTally(userId: string, kind: DrillKind, score: number): KindTally {
  const forUser = talliesByUser[userId] ?? (talliesByUser[userId] = {});
  const current = forUser[kind] ?? { attempted: 0, correct: 0 };
  const next: KindTally = {
    attempted: current.attempted + 1,
    correct: current.correct + (score >= 0.5 ? 1 : 0),
  };
  forUser[kind] = next;
  return next;
}

function localDate(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function seenSet(userId: string): Set<string> {
  if (!seenByUser[userId]) seenByUser[userId] = new Set();
  return seenByUser[userId];
}


export function nextDrills(
  userId: string,
  kind: DrillKind,
  mode: DrillMode,
  filter: DrillFilter = {},
): DrillNextResponse | null {
  const seen = seenSet(userId);
  const pool = DEMO_DRILLS.filter(
    (d) => d.kind === kind && !seen.has(d.id) && matchesFilter(d, filter),
  );
  if (pool.length === 0) return null;
  const items = mode === 'storm' ? pool.slice(0, 30) : pool.slice(0, 1);
  return {
    items,
    mode,
    runId: mode === 'storm' ? uuid() : null,
  };
}


export function drillById(id: string): DrillItem | null {
  return DEMO_DRILLS.find((item) => item.id === id) ?? null;
}


function matchesFilter(item: DrillItem, filter: DrillFilter): boolean {
  if (filter.color && drillSide(item) !== filter.color) return false;
  if (filter.eco && item.game?.eco?.toUpperCase() !== filter.eco) return false;

  if (filter.opening) {
    const opening = item.game?.opening?.toLowerCase() ?? '';
    if (!opening.includes(filter.opening.toLowerCase())) return false;
  }

  
  if (filter.player) {
    const wanted = filter.player.toLowerCase();
    const sides = [item.game?.white, item.game?.black];
    if (!sides.some((side) => side?.toLowerCase() === wanted)) return false;
  }

  if (filter.opponent) {
    const wanted = filter.opponent.toLowerCase();
    const side = drillSide(item);
    
    const names =
      filter.color && side
        ? [side === 'w' ? item.game?.black : item.game?.white]
        : [item.game?.white, item.game?.black];
    if (!names.some((name) => name?.toLowerCase() === wanted)) return false;
  }

  if (filter.result && drillResult(item) !== filter.result) return false;
  if (filter.fen && !positionsOf(item).has(positionKeyOf(filter.fen))) return false;

  const words = filter.q?.toLowerCase().split(/\s+/).filter(Boolean) ?? [];
  if (words.length === 0) return true;
  const haystack = [
    item.game?.opening ?? '',
    item.game?.eco ?? '',
    item.game?.white ?? '',
    item.game?.black ?? '',
  ]
    .join(' ')
    .toLowerCase();
  return words.every((word) => haystack.includes(word));
}


function drillSide(item: DrillItem): DrillColor | undefined {
  if (item.kind === 'GUESS') return (item.startPly ?? 0) % 2 === 0 ? 'w' : 'b';
  if (item.colorToMove === 'w' || item.colorToMove === 'b') return item.colorToMove;
  const side = item.fen?.split(' ')[1];
  return side === 'w' || side === 'b' ? side : undefined;
}


function drillResult(item: DrillItem): DrillResult | undefined {
  const result = item.game?.result;
  const side = drillSide(item);
  if (!result || !side) return undefined;
  if (result === '1/2-1/2') return 'DRAW';
  const winner: DrillColor | undefined =
    result === '1-0' ? 'w' : result === '0-1' ? 'b' : undefined;
  if (!winner) return undefined;
  return winner === side ? 'WIN' : 'LOSS';
}


function positionKeyOf(fen: string): string {
  return (normalizeFen(fen) ?? fen).split(/\s+/).slice(0, 4).join(' ');
}


function positionsOf(item: DrillItem): Set<string> {
  const keys = new Set<string>();
  if (item.fen) keys.add(positionKeyOf(item.fen));
  if (item.pgn) {
    const parsed = parsePgn(item.pgn);
    if (parsed.ok) {
      const first = parsed.value.nodes[0];
      if (first) keys.add(positionKeyOf(first.before));
      for (const move of parsed.value.nodes) {
        keys.add(positionKeyOf(move.after));
        for (const variation of move.variations) {
          for (const branch of variation) keys.add(positionKeyOf(branch.after));
        }
      }
    }
  }
  return keys;
}


export function searchDrillPlayers(query: string, limit: number): DrillPlayerSuggestion[] {
  const needle = query.trim().toLowerCase();
  const games = new Map<string, number>();
  for (const item of DEMO_DRILLS) {
    for (const name of [item.game?.white, item.game?.black]) {
      if (name) games.set(name, (games.get(name) ?? 0) + 1);
    }
  }
  return [...games]
    .filter(([name]) => name.toLowerCase().includes(needle))
    .map(([name, count]) => ({ name, games: count }))
    .sort((a, b) => b.games - a.games || a.name.localeCompare(b.name))
    .slice(0, limit);
}


export function recordDrillAttempt(
  userId: string,
  drillId: string,
  body: DrillAttemptBody,
): DrillAttemptResponse | null {
  const item = DEMO_DRILLS.find((d) => d.id === drillId);
  if (!item) return null;
  seenSet(userId).add(drillId);

  const score = attemptScore(body);
  
  const tally = score === null ? null : bumpTally(userId, item.kind, score);
  const response: DrillAttemptResponse = {
    applied: tally !== null,
    trainingRating: 1500,
    itemRating: item.rating,
    attempted: tally?.attempted ?? 0,
    correct: tally?.correct ?? 0,
    percentCorrect: tally ? percentCorrect(tally) : 0,
  };
  if ('yourGoodMoves' in body) {
    response.yourGoodMoves = body.yourGoodMoves;
    response.playerGoodMoves = body.playerGoodMoves;
    response.sameMoves = body.sameMoves;
    response.movesPlayed = body.movesPlayed;
    response.playerEstimatedRating = item.game?.whiteElo ?? null;
  }
  return response;
}


export function submitDrillStorm(
  userId: string,
  kind: DrillKind,
  body: DrillStormSubmitBody,
): DrillStormAttempt {
  const today = localDate();
  const forUser = stormByUser[userId] ?? (stormByUser[userId] = {});
  const existing = forUser[kind];
  if (existing && existing.date === today) {
    throw new ApiError('already_submitted', HTTP_STATUS.CONFLICT, 'ALREADY_SUBMITTED');
  }
  const entry: StormEntry = {
    date: body.date ?? today,
    correct: body.correct,
    errors: body.errors,
    timeSpentSeconds: body.timeSpentSeconds,
    runId: body.runId ?? null,
    finishedAt: new Date().toISOString(),
  };
  forUser[kind] = entry;
  return {
    id: uuid(),
    kind,
    date: entry.date,
    userId,
    correct: entry.correct,
    errors: entry.errors,
    timeSpentSeconds: entry.timeSpentSeconds,
    runId: entry.runId,
    finishedAt: entry.finishedAt,
  };
}


export function drillStormLeaderboard(userId: string, kind: DrillKind): LeaderboardEntry[] {
  const entries: LeaderboardEntry[] = SEED_INTUITION.map((e) => ({ ...e, rank: 0 }));
  const mine = stormByUser[userId]?.[kind];
  if (mine) {
    entries.push({
      userId,
      displayName: DISPLAY_NAMES[userId] ?? 'Игрок',
      correct: mine.correct,
      errors: mine.errors,
      timeSpentSeconds: mine.timeSpentSeconds,
      rank: 0,
    });
  }
  return entries
    .sort(
      (a, b) =>
        b.correct - a.correct || a.errors - b.errors || a.timeSpentSeconds - b.timeSpentSeconds,
    )
    .map((e, i) => ({ ...e, rank: i + 1 }));
}
