import type {
  EventAccess,
  EventDaily,
  EventDetail,
  EventHistoryResponse,
  EventLevel,
  EventLevelState,
  EventLevelSummary,
  EventListResponse,
  EventProgress,
  EventSolutionResponse,
  EventReward,
  EventResultRequest,
  EventResultResponse,
  EventSummary,
  EventTier,
} from '@/api/events';
import { positionLine } from '@/features/session/utils/position-line';
import { ApiError } from '@/lib/api';
import { HTTP_STATUS } from '@/constants';
import { DEMO_POSITIONS } from '@/mocks/data/positions';
import {
  EVENT_BOTS,
  EVENT_PROGRESS_SEEDS,
  EVENT_RECORDS,
  type EventRecord,
} from '@/mocks/data/events';
import { seedTierOf } from '@/mocks/handlers/auth';
import { uuid } from '@/mocks/uuid';


interface Attempt {
  id: string;
  userId: string;
  eventId: string;
  levelId: string;
  finished: boolean;
  outcome?: 'WIN' | 'LOSS' | 'DRAW' | 'SKIPPED' | 'SOLUTION_VIEWED';
  moves?: string[];
  hintsUsed?: number;
  durationMs?: number | null;
  solutionViewed?: boolean;
  completedAt?: string;
}

const progressByUser = new Map<string, Map<string, EventProgress>>();
const attempts = new Map<string, Attempt>();
const activeAttempts = new Map<string, string>();

function tierRank(tier: EventTier): number {
  return tier === 'PRO' ? 2 : tier === 'LITE' ? 1 : 0;
}

function tierOf(userId: string): EventTier {
  return seedTierOf(userId) ?? 'FREE';
}

function canOpen(userId: string, access: EventAccess): boolean {
  return tierRank(tierOf(userId)) >= tierRank(access.tier);
}

function progressOf(userId: string, record: EventRecord): EventProgress | null {
  if (record.status === 'UPCOMING') return null;

  const stored = progressByUser.get(userId)?.get(record.id);
  if (stored) return stored;

  const seed = EVENT_PROGRESS_SEEDS[record.id];
  const total = record.levels.length;
  const completed = Math.min(seed?.completed ?? 0, total);
  const completedToday = Math.min(seed?.completedToday ?? 0, record.dailyLimit);
  const completedLevelIds = record.levels.slice(0, completed).map((level) => level.id);

  return {
    eventId: record.id,
    levelsCompleted: completed,
    levelsTotal: total,
    percent: total === 0 ? 0 : Math.round((completed / total) * 100),
    currentLevelId: record.levels[completed]?.id ?? null,
    completedLevelIds,
    daily: {
      limit: record.dailyLimit,
      completedToday,
      remaining: Math.max(0, record.dailyLimit - completedToday),
      resetsAt: '2026-11-06T00:00:00Z',
    },
    rewardStates: record.rewards.map((item) => ({
      rewardId: item.id,
      state: completed >= item.requiredLevels ? 'GRANTED' : 'LOCKED',
      requiredLevels: item.requiredLevels,
    })),
    startedAt: seed?.startedAt ?? new Date().toISOString(),
    completedAt: completed === total ? (seed?.completedAt ?? null) : null,
  };
}

function saveProgress(userId: string, progress: EventProgress): void {
  const user = progressByUser.get(userId) ?? new Map<string, EventProgress>();
  user.set(progress.eventId, progress);
  progressByUser.set(userId, user);
}

function rewardState(reward: EventReward, completed: number): EventReward {
  const granted = completed >= reward.requiredLevels;
  return {
    ...reward,
    state: granted ? 'GRANTED' : 'LOCKED',
    grantedAt: granted ? (reward.grantedAt ?? '2026-11-05T12:00:00Z') : null,
  };
}

function rewardsOf(record: EventRecord, completed: number): EventReward[] {
  return record.rewards.map((item) => rewardState(item, completed));
}

function stateFor(
  record: EventRecord,
  progress: EventProgress | null,
  index: number,
  locked: boolean,
): EventLevelState {
  if (locked) return 'LOCKED';
  if (!progress) return 'LOCKED';
  const level = record.levels[index];
  if (!level) return 'LOCKED';
  if (progress.completedLevelIds.includes(level.id)) return 'COMPLETED';
  const firstOpen = record.levels.find(
    (candidate) => !progress.completedLevelIds.includes(candidate.id),
  );
  if (firstOpen?.id !== level.id) return 'LOCKED';
  return progress.daily.remaining > 0 ? 'AVAILABLE' : 'LIMIT_REACHED';
}

function levelSummaries(
  record: EventRecord,
  progress: EventProgress | null,
  locked: boolean,
): EventLevelSummary[] {
  return record.levels.map((level, index) => ({
    id: level.id,
    index: level.index,
    title: level.title,
    type: level.type,
    state: stateFor(record, progress, index, locked),
    iconUrl: null,
    access: level.access,
  }));
}

function summaryOf(userId: string, record: EventRecord): EventSummary {
  const locked = !canOpen(userId, record.access);
  const progress = locked ? null : progressOf(userId, record);
  const main = record.rewards.find((item) => item.isMain) ?? null;
  const completed = progress?.levelsCompleted ?? 0;
  const finished = record.status === 'FINISHED' || record.status === 'CANCELLED';

  return {
    id: record.id,
    slug: record.slug,
    title: record.title,
    subtitle: record.subtitle,
    status: record.status,
    startsAt: record.startsAt,
    endsAt: record.endsAt,
    access: record.access,
    locked,
    backgroundUrl: record.backgroundUrl,
    levelsTotal: record.levels.length,
    levelsCompleted: locked ? null : finished || record.status === 'ACTIVE' ? completed : null,
    progressPercent: locked
      ? null
      : finished || record.status === 'ACTIVE'
        ? (progress?.percent ?? 0)
        : null,
    daily: locked ? null : record.status === 'ACTIVE' ? (progress?.daily ?? null) : null,
    currentLevelId: locked
      ? null
      : record.status === 'ACTIVE'
        ? (progress?.currentLevelId ?? null)
        : null,
    rewardPreview: main ? rewardState(main, completed) : null,
    myResult: finished
      ? {
          status: record.status === 'CANCELLED' ? 'CANCELLED' : 'COMPLETED',
          levelsCompleted: completed,
          levelsTotal: record.levels.length,
          completed: completed === record.levels.length,
          rewardCount:
            progress?.rewardStates.filter((item) => item.state === 'GRANTED').length ?? 0,
        }
      : null,
  };
}

export function listEvents(userId: string): EventListResponse {
  const records = EVENT_RECORDS;
  const byStart = (a: EventRecord, b: EventRecord) => a.startsAt.localeCompare(b.startsAt);
  const byEnd = (a: EventRecord, b: EventRecord) => b.endsAt.localeCompare(a.endsAt);

  return {
    upcoming: records
      .filter((record) => record.status === 'UPCOMING')
      .sort(byStart)
      .map((record) => summaryOf(userId, record)),
    active: records
      .filter((record) => record.status === 'ACTIVE')
      .sort((a, b) => a.endsAt.localeCompare(b.endsAt) || byStart(a, b))
      .map((record) => summaryOf(userId, record)),
    history: records
      .filter((record) => record.status === 'FINISHED' || record.status === 'CANCELLED')
      .sort(byEnd)
      .map((record) => summaryOf(userId, record)),
    nextCursor: null,
  };
}

export function eventDetailOr404(userId: string, eventId: string): EventDetail {
  const record = EVENT_RECORDS.find((item) => item.id === eventId);
  if (!record) throw new ApiError('Event not found', HTTP_STATUS.NOT_FOUND);

  const summary = summaryOf(userId, record);
  const locked = summary.locked;
  const progress = locked ? null : progressOf(userId, record);
  const completed = progress?.levelsCompleted ?? 0;

  return {
    ...summary,
    version: 1,
    description: record.description,
    durationDays: record.durationDays,
    dailyLimit: record.dailyLimit,
    assets: { backgroundUrl: record.backgroundUrl },
    levels: locked ? [] : levelSummaries(record, progress, false),
    rewards: rewardsOf(record, completed),
    progress,
  };
}

function findRecord(eventId: string): EventRecord {
  const record = EVENT_RECORDS.find((item) => item.id === eventId);
  if (!record) throw new ApiError('Event not found', HTTP_STATUS.NOT_FOUND);
  return record;
}

export function startEventLevel(
  userId: string,
  eventId: string,
  levelId: string,
): { attemptId: string; level: EventLevel } {
  const record = findRecord(eventId);
  if (!canOpen(userId, record.access)) {
    throw new ApiError('ACCESS', HTTP_STATUS.FORBIDDEN);
  }
  if (record.status === 'UPCOMING') {
    throw new ApiError('EVENT_NOT_STARTED', HTTP_STATUS.CONFLICT);
  }
  if (record.status === 'FINISHED' || record.status === 'CANCELLED') {
    throw new ApiError('EVENT_FINISHED', HTTP_STATUS.GONE);
  }

  const index = record.levels.findIndex((level) => level.id === levelId);
  const level = record.levels[index];
  if (!level) throw new ApiError('NOT_FOUND', HTTP_STATUS.NOT_FOUND);

  const progress = progressOf(userId, record);
  const state = stateFor(record, progress, index, false);
  if (state === 'LOCKED') throw new ApiError('LEVEL_LOCKED', HTTP_STATUS.CONFLICT);
  if (state === 'LIMIT_REACHED') throw new ApiError('DAILY_LIMIT', HTTP_STATUS.TOO_MANY_REQUESTS);

  const key = `${userId}:${eventId}:${levelId}`;
  const existing = activeAttempts.get(key);
  if (existing) {
    const attempt = attempts.get(existing);
    if (attempt && !attempt.finished) {
      return {
        attemptId: attempt.id,
        level: levelDetail(record, level, index, attempt.id),
      };
    }
  }

  const attempt: Attempt = {
    id: uuid(),
    userId,
    eventId,
    levelId,
    finished: false,
  };
  attempts.set(attempt.id, attempt);
  activeAttempts.set(key, attempt.id);

  return {
    attemptId: attempt.id,
    level: levelDetail(record, level, index, attempt.id),
  };
}

function levelDetail(
  record: EventRecord,
  level: EventRecord['levels'][number],
  index: number,
  attemptId: string,
): EventLevel {
  const position =
    level.type === 'TASK' ? (DEMO_POSITIONS[index % DEMO_POSITIONS.length] ?? null) : null;
  const eventBot = level.type === 'BOT' ? (EVENT_BOTS[index % EVENT_BOTS.length] ?? null) : null;
  const line = position ? positionLine(position) : null;
  const moveHint = line?.tree.rootChildren[0]?.uciMove ?? null;
  return {
    id: level.id,
    eventId: record.id,
    index: level.index,
    title: level.title,
    type: level.type,
    intro:
      level.type === 'BOT'
        ? 'Партия с ботом: победи, чтобы закрыть уровень.'
        : 'Реши позицию, чтобы закрыть уровень. Подсказка не блокирует награду, показ решения — ошибка.',
    attemptId,
    payload:
      level.type === 'BOT'
        ? {
            kind: 'BOT',
            fen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',
            userColor: 'white',
            bot: eventBot ?? undefined,
            winCondition: 'MATE',
            rewards: { win: 'COMPLETE', draw: 'RETRY', loss: 'RETRY' },
          }
        : {
            kind: 'TASK',
            fen: position?.fen ?? null,
            userColor: position?.sideToMove === 'b' ? 'black' : 'white',
            hints: { allowed: 1, moveHint },
            showSolution: true,
          },
  };
}

function nextLevelOf(
  record: EventRecord,
  progress: EventProgress,
): {
  nextLevelId: string | null;
  nextLevelState: EventLevelState | null;
} {
  const next = record.levels.find((level) => !progress.completedLevelIds.includes(level.id));
  if (!next) return { nextLevelId: null, nextLevelState: null };
  return {
    nextLevelId: next.id,
    nextLevelState: progress.daily.remaining > 0 ? 'AVAILABLE' : 'LIMIT_REACHED',
  };
}

export function submitEventResult(
  attemptId: string,
  body: EventResultRequest,
): EventResultResponse {
  const attempt = attempts.get(attemptId);
  if (!attempt) throw new ApiError('NOT_FOUND', HTTP_STATUS.NOT_FOUND);
  if (attempt.finished) throw new ApiError('ATTEMPT_CLOSED', HTTP_STATUS.CONFLICT);

  attempt.finished = true;
  attempt.outcome = body.outcome;
  attempt.moves = body.moves ?? [];
  attempt.hintsUsed = body.hintsUsed ?? 0;
  attempt.durationMs = body.durationMs ?? null;
  attempt.solutionViewed = false;
  attempt.completedAt = new Date().toISOString();
  const record = findRecord(attempt.eventId);
  const progress = progressOf(attempt.userId, record);
  if (!progress) throw new ApiError('NOT_FOUND', HTTP_STATUS.NOT_FOUND);

  const alreadyCompleted = progress.completedLevelIds.includes(attempt.levelId);
  let next = progress;
  const rewardsGranted: EventReward[] = [];

  if (body.outcome === 'WIN' && !alreadyCompleted) {
    const completedLevelIds = [...progress.completedLevelIds, attempt.levelId];
    const completed = completedLevelIds.length;
    const completedToday = progress.daily.completedToday + 1;
    const daily: EventDaily = {
      ...progress.daily,
      completedToday,
      remaining: Math.max(0, progress.daily.limit - completedToday),
    };
    const rewardStates = record.rewards.map((item) => ({
      rewardId: item.id,
      state: completed >= item.requiredLevels ? ('GRANTED' as const) : ('LOCKED' as const),
      requiredLevels: item.requiredLevels,
    }));

    for (const item of record.rewards) {
      if (
        completed >= item.requiredLevels &&
        !progress.rewardStates.some((r) => r.rewardId === item.id && r.state === 'GRANTED')
      ) {
        rewardsGranted.push(rewardState(item, completed));
      }
    }

    next = {
      ...progress,
      levelsCompleted: completed,
      percent:
        record.levels.length === 0 ? 0 : Math.round((completed / record.levels.length) * 100),
      currentLevelId: record.levels[completed]?.id ?? null,
      completedLevelIds,
      daily,
      rewardStates,
      completedAt:
        completed === record.levels.length ? new Date().toISOString() : progress.completedAt,
    };
    saveProgress(attempt.userId, next);
  }

  const nextLevel = nextLevelOf(record, next);
  return {
    accepted: true,
    levelState: body.outcome === 'WIN' ? 'COMPLETED' : 'RETRY',
    progress: next,
    nextLevelId: nextLevel.nextLevelId,
    nextLevelState: nextLevel.nextLevelState,
    eventCompleted: next.levelsCompleted === record.levels.length,
    daily: next.daily,
    rewardsGranted,
  };
}


function solutionMovesOf(level: EventLevel): string[] {
  const position = DEMO_POSITIONS.find((item) => item.fen === level.payload.fen);
  if (!position) return [];
  const line = positionLine(position);
  if (!line) return [];
  const moves: string[] = [];
  let nodes = line.tree.rootChildren;
  while (nodes.length > 0) {
    const node = nodes[0];
    if (!node) break;
    moves.push(node.uciMove);
    if (node.replyUci) moves.push(node.replyUci);
    nodes = node.children ?? [];
  }
  return moves;
}


export function eventSolution(
  userId: string,
  eventId: string,
  attemptId: string,
): EventSolutionResponse {
  const attempt = attempts.get(attemptId);
  if (!attempt || attempt.userId !== userId || attempt.eventId !== eventId) {
    throw new ApiError('NOT_FOUND', HTTP_STATUS.NOT_FOUND);
  }
  if (attempt.finished) throw new ApiError('ATTEMPT_CLOSED', HTTP_STATUS.CONFLICT);

  const record = findRecord(eventId);
  const index = record.levels.findIndex((level) => level.id === attempt.levelId);
  const level = record.levels[index];
  if (!level) throw new ApiError('NOT_FOUND', HTTP_STATUS.NOT_FOUND);

  attempt.finished = true;
  attempt.outcome = 'SOLUTION_VIEWED';
  attempt.solutionViewed = true;
  attempt.completedAt = new Date().toISOString();
  const detail = levelDetail(record, level, index, attemptId);
  return {
    attemptId,
    levelState: 'RETRY',
    solution: { moves: solutionMovesOf(detail), alternatives: [] },
  };
}


export function eventHistory(userId: string, eventId: string): EventHistoryResponse {
  const record = findRecord(eventId);
  const progress = progressOf(userId, record);
  if (!progress) throw new ApiError('NOT_FOUND', HTTP_STATUS.NOT_FOUND);

  const completed = progress.levelsCompleted === record.levels.length;
  const status: EventHistoryResponse['status'] =
    record.status === 'CANCELLED'
      ? 'CANCELLED'
      : completed
        ? 'COMPLETED'
        : record.status === 'FINISHED'
          ? 'EXPIRED'
          : 'IN_PROGRESS';

  const levels = record.levels.map((level, index) => {
    const levelAttempts = [...attempts.values()]
      .filter(
        (attempt) =>
          attempt.userId === userId && attempt.eventId === eventId && attempt.levelId === level.id,
      )
      .sort((a, b) => (a.completedAt ?? '').localeCompare(b.completedAt ?? ''));
    const last = levelAttempts.at(-1);
    return {
      levelId: level.id,
      index: level.index,
      title: level.title,
      type: level.type,
      state: stateFor(record, progress, index, false),
      completedAt: progress.completedLevelIds.includes(level.id) ? progress.completedAt : null,
      attemptsCount: levelAttempts.length,
      ...(last
        ? {
            lastAttempt: {
              attemptId: last.id,
              outcome: last.outcome ?? 'SKIPPED',
              durationMs: last.durationMs ?? null,
              hintsUsed: last.hintsUsed ?? 0,
              solutionViewed: last.solutionViewed === true,
              moves: last.moves ?? [],
            },
          }
        : {}),
    };
  });

  return {
    event: summaryOf(userId, record),
    eventId,
    status,
    completed,
    startedAt: progress.startedAt,
    completedAt: progress.completedAt,
    levelsCompleted: progress.levelsCompleted,
    levelsTotal: progress.levelsTotal,
    rewards: rewardsOf(record, progress.levelsCompleted),
    levels,
  };
}


export function resetEventsState(): void {
  progressByUser.clear();
  attempts.clear();
  activeAttempts.clear();
}
