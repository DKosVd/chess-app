import { ApiError } from '@/lib/api';
import { HTTP_STATUS } from '@/constants';
import type {
  DrillAttemptBody,
  DrillAttemptResponse,
  DrillKind,
  DrillMode,
  DrillNextResponse,
  DrillStormAttempt,
  DrillStormSubmitBody,
} from '@/api/drills';
import type { LeaderboardEntry } from '@/api/challenge';
import { DEMO_DRILLS } from '@/mocks/data/drills';
import { uuid } from '@/mocks/uuid';



const DISPLAY_NAMES: Record<string, string> = {
  'dd6146ad-4344-4893-b123-a5051e15102b': 'Лайт Игрок',
  '0a0a0a0a-0a0a-40a0-80a0-0a0a0a0a0a0a': 'Pro Студент',
  '33333333-3333-4333-8333-333333333333': 'Свободный Игрок',
};


const SEED_STORM: Omit<LeaderboardEntry, 'rank'>[] = [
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
): DrillNextResponse | null {
  const seen = seenSet(userId);
  const pool = DEMO_DRILLS.filter((d) => d.kind === kind && !seen.has(d.id));
  if (pool.length === 0) return null;
  const items = mode === 'storm' ? pool.slice(0, 30) : pool.slice(0, 1);
  return {
    items,
    mode,
    runId: mode === 'storm' ? uuid() : null,
  };
}


export function recordDrillAttempt(
  userId: string,
  drillId: string,
  body: DrillAttemptBody,
): DrillAttemptResponse | null {
  const item = DEMO_DRILLS.find((d) => d.id === drillId);
  if (!item) return null;
  seenSet(userId).add(drillId);

  const response: DrillAttemptResponse = {
    applied: true,
    trainingRating: 1500,
    kindRating: 1500,
    itemRating: item.rating,
  };
  if ('yourGoodMoves' in body) {
    response.yourGoodMoves = body.yourGoodMoves;
    response.playerGoodMoves = body.playerGoodMoves;
    response.sameMoves = body.sameMoves;
    response.movesPlayed = body.movesPlayed;
    response.yourEstimatedRating = 1500;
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
  const entries: LeaderboardEntry[] = SEED_STORM.map((e) => ({ ...e, rank: 0 }));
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
