import { ApiError } from '@/lib/api';
import { HTTP_STATUS } from '@/constants';
import { fenToBoardSvg } from '@/lib/fen-svg';
import type { LearningQueueItem } from '@/api/progress';
import type { DrillItem, DrillKind } from '@/api/drills';
import type {
  ReviewCounts,
  ReviewFilter,
  ReviewItem,
  ReviewKind,
  ReviewStatus,
} from '@/api/review';
import type { Session, SessionAttempt } from '@/api/session';
import { DEMO_DRILLS } from '@/mocks/data/drills';
import { DEMO_POSITIONS, DEMO_POSITION_IDS } from '@/mocks/data/positions';
import { registerSessionEffect, createSession } from './sessions';
import { setReviewCounts } from './progress';




const FIRST_STEP_DAYS = 7;
const SECOND_STEP_DAYS = 14;
const ERROR_DAYS = 2;
const MASTER_SOLVES = 3;


type ReviewStage = Exclude<ReviewStatus, 'READY'> | null;

interface ReviewRecord {
  reviewStatus: ReviewStage;
  nextReviewAt: string | null;
  masteredAt: string | null;
  savedByUser: boolean;
  timesSeen: number;
  independentSolves: number;
  failures: number;
  hintsUsed: number;
}

type UserReviews = Record<string, ReviewRecord>;
const reviewStore: Record<string, UserReviews> = {};

function isoDaysFromNow(days: number): string {
  return new Date(Date.now() + days * 86_400_000).toISOString();
}

function record(reviewStatus: ReviewStage, over: Partial<ReviewRecord> = {}): ReviewRecord {
  return {
    reviewStatus,
    nextReviewAt: null,
    masteredAt: null,
    savedByUser: false,
    timesSeen: 1,
    independentSolves: 0,
    failures: 0,
    hintsUsed: 0,
    ...over,
  };
}


function liteProfile(): UserReviews {
  return {
    'aaaaaaaa-bbbb-4ccc-8ddd-111111111111': record('SCHEDULED', {
      timesSeen: 3,
      failures: 1,
      nextReviewAt: isoDaysFromNow(0),
    }),
    'aaaaaaaa-bbbb-4ccc-8ddd-222222222222': record('SCHEDULED', {
      timesSeen: 2,
      hintsUsed: 1,
      nextReviewAt: isoDaysFromNow(0),
    }),
    'aaaaaaaa-bbbb-4ccc-8ddd-333333333333': record('SCHEDULED', {
      timesSeen: 2,
      independentSolves: 1,
      savedByUser: true,
      nextReviewAt: isoDaysFromNow(1),
    }),
    'aaaaaaaa-bbbb-4ccc-8ddd-444444444444': record('MASTERED', {
      timesSeen: 5,
      independentSolves: 3,
      savedByUser: true,
      masteredAt: isoDaysFromNow(-5),
    }),
    'aaaaaaaa-bbbb-4ccc-8ddd-555555555555': record('MASTERED', {
      timesSeen: 4,
      independentSolves: 2,
      masteredAt: isoDaysFromNow(-2),
    }),
  };
}


function proProfile(): UserReviews {
  return {
    'aaaaaaaa-bbbb-4ccc-8ddd-111111111111': record('SCHEDULED', {
      nextReviewAt: isoDaysFromNow(0),
    }),
    'aaaaaaaa-bbbb-4ccc-8ddd-333333333333': record('SCHEDULED', {
      savedByUser: true,
      nextReviewAt: isoDaysFromNow(1),
    }),
    'aaaaaaaa-bbbb-4ccc-8ddd-444444444444': record('MASTERED', {
      masteredAt: isoDaysFromNow(-3),
    }),
  };
}

const LITE_ID = 'dd6146ad-4344-4893-b123-a5051e15102b';
const PRO_ID = '0a0a0a0a-0a0a-40a0-80a0-0a0a0a0a0a0a';


const EMPTY_FEN = '8/8/8/8/8/8/8/8 w - - 0 1';


const DRILL_LOG_TOPIC: Partial<Record<DrillKind, string>> = {
  INTUITION: 'мат в один ход',
  QUIET: 'улучшение позиции',
};


function seedReviewStore(): void {
  reviewStore[LITE_ID] = liteProfile();
  reviewStore[PRO_ID] = proProfile();
  syncReviewCounts(LITE_ID);
  syncReviewCounts(PRO_ID);
}

seedReviewStore();


export function resetReviewState(): void {
  for (const key of Object.keys(reviewStore)) delete reviewStore[key];
  seedReviewStore();
}

function recordsFor(userId: string): UserReviews {
  return reviewStore[userId] ?? {};
}

function ensureUserRecords(userId: string): UserReviews {
  if (!reviewStore[userId]) reviewStore[userId] = {};
  return reviewStore[userId];
}


function isDue(r: ReviewRecord): boolean {
  return r.nextReviewAt !== null && new Date(r.nextReviewAt).getTime() <= Date.now();
}


function statusOf(r: ReviewRecord): ReviewStatus | null {
  if (r.reviewStatus === 'SCHEDULED' && isDue(r)) return 'READY';
  return r.reviewStatus;
}


function stepDays(independentSolves: number): number {
  return independentSolves <= 1 ? FIRST_STEP_DAYS : SECOND_STEP_DAYS;
}

function toItem(positionId: string, r: ReviewRecord, log = false): ReviewItem {
  const pos = DEMO_POSITIONS.find((p) => p.id === positionId);
  const fen = pos?.fen ?? EMPTY_FEN;
  return {
    positionId,
    reviewStatus: statusOf(r),
    
    boardSvg: fenToBoardSvg(fen) ?? '',
    nextReviewAt: r.nextReviewAt,
    masteredAt: r.masteredAt,
    savedByUser: r.savedByUser,
    timesSeen: r.timesSeen,
    independentSolves: r.independentSolves,
    failures: r.failures,
    hintsUsed: r.hintsUsed,
    
    fen,
    sideToMove: pos?.sideToMove ?? 'w',
    category: null, 
    topic: pos?.topic ?? '',
    questionTitle: pos?.questionTitle ?? '',
    editorialRating: pos?.editorialRating ?? 0,
    themeId: null,
    tags: [],
    
    sourceType: log ? 'POSITION' : null,
    sessionType: log ? 'DAILY_PLAN' : null,
    drillKind: null,
    drillItemId: null,
    result: null,
    playedAt: null,
    score: null,
  };
}


function drillLogRow(card: DrillItem): ReviewItem {
  const fen = card.fen ?? EMPTY_FEN;
  const topic = DRILL_LOG_TOPIC[card.kind] ?? card.kind;
  return {
    positionId: null,
    reviewStatus: null,
    boardSvg: fenToBoardSvg(fen) ?? '',
    nextReviewAt: null,
    masteredAt: null,
    savedByUser: false,
    timesSeen: 1,
    independentSolves: 0,
    failures: 0,
    hintsUsed: 0,
    fen,
    sideToMove: card.colorToMove ?? 'w',
    category: null,
    topic,
    questionTitle: topic,
    editorialRating: card.rating,
    themeId: null,
    tags: [],
    sourceType: 'DRILL',
    sessionType: 'DRILL',
    drillKind: card.kind,
    drillItemId: card.id,
    result: 'SOLVED',
    playedAt: isoDaysFromNow(0),
    score: null,
  };
}


function drillLogRows(): ReviewItem[] {
  const kinds: DrillKind[] = ['INTUITION', 'QUIET'];
  return kinds.flatMap((kind) => {
    const card = DEMO_DRILLS.find((item) => item.kind === kind);
    return card ? [drillLogRow(card)] : [];
  });
}


function matches(r: ReviewRecord, filter: ReviewFilter): boolean {
  const status = statusOf(r);
  switch (filter) {
    case 'ALL':
    case 'HISTORY':
      return true;
    case 'QUEUE':
      return status === 'READY' || status === 'SCHEDULED';
    case 'READY':
      return status === 'READY';
    case 'SCHEDULED':
      return status === 'SCHEDULED';
    case 'REVIEW':
      return status !== null || r.savedByUser;
    case 'ERRORS':
      return r.failures > 0;
    case 'WITH_HELP':
      return r.hintsUsed > 0;
    case 'MASTERED':
      return status === 'MASTERED';
    case 'FAVORITES':
      return r.savedByUser;
  }
}


function duePositionIds(records: UserReviews): string[] {
  return Object.entries(records)
    .filter(([, r]) => statusOf(r) === 'READY')
    .map(([id]) => id);
}


export function learningQueueFor(userId: string): LearningQueueItem[] {
  const records = recordsFor(userId);
  return DEMO_POSITION_IDS.flatMap((positionId) => {
    const rec = records[positionId];
    const status = rec ? statusOf(rec) : null;
    if (!rec || (status !== 'READY' && status !== 'SCHEDULED')) return [];
    return [
      {
        positionId,
        reviewStatus: status,
        nextReviewAt: rec.nextReviewAt,
        failures: rec.failures,
        independentSolves: rec.independentSolves,
        hintsUsed: rec.hintsUsed,
      },
    ];
  });
}


function syncReviewCounts(userId: string): void {
  setReviewCounts(userId, reviewCounts(userId), learningQueueFor(userId));
}


function applyReviewComplete(userId: string | null, attempts: SessionAttempt[]): void {
  if (!userId) return;
  const records = recordsFor(userId);
  if (Object.keys(records).length === 0) return;
  for (const a of attempts) {
    const rec = records[a.positionId];
    if (!rec) continue;
    rec.timesSeen += 1;
    if (a.hadError) rec.failures += 1;
    if (a.hintPieceUsed || a.hintMoveUsed) rec.hintsUsed += 1;

    
    
    if (rec.reviewStatus === 'SCHEDULED' && !isDue(rec)) continue;

    if (a.result === 'SOLVED') {
      rec.independentSolves += 1;
      if (rec.independentSolves >= MASTER_SOLVES) {
        rec.reviewStatus = 'MASTERED';
        rec.masteredAt = new Date().toISOString();
        rec.nextReviewAt = null;
      } else {
        rec.reviewStatus = 'SCHEDULED';
        rec.nextReviewAt = isoDaysFromNow(stepDays(rec.independentSolves));
      }
      continue;
    }

    const solvedWithHelp = a.result === 'SOLVED_AFTER_ERROR' || a.result === 'SOLVED_WITH_HELP';
    rec.reviewStatus = 'SCHEDULED';
    rec.nextReviewAt = isoDaysFromNow(solvedWithHelp ? ERROR_DAYS : 0);
  }
  syncReviewCounts(userId);
}


registerSessionEffect(({ userId, type, attempts }) => {
  if (type === 'REVIEW') applyReviewComplete(userId, attempts);
});


function kindMatches(item: ReviewItem, kind: ReviewKind): boolean {
  if (item.drillKind === kind) return true;
  if (kind === 'DAILY') return item.sessionType === 'DAILY_PLAN';
  return item.sessionType === kind;
}


export function listReviews(
  userId: string,
  filter: ReviewFilter = 'ALL',
  kind: ReviewKind | null = null,
): ReviewItem[] {
  const records = recordsFor(userId);
  const log = filter === 'ALL' || filter === 'HISTORY';
  const positions = DEMO_POSITION_IDS.filter(
    (id) => id in records && matches(records[id], filter),
  ).map((id) => toItem(id, records[id], log));
  const rows = log ? [...positions, ...drillLogRows()] : positions;
  return kind ? rows.filter((row) => kindMatches(row, kind)) : rows;
}


export function reviewCounts(userId: string): ReviewCounts {
  const rows = Object.values(recordsFor(userId));
  return {
    readyCount: rows.filter((r) => statusOf(r) === 'READY').length,
    scheduledCount: rows.filter((r) => statusOf(r) === 'SCHEDULED').length,
  };
}


export function submitReviewAttempt(userId: string | null, attempt: SessionAttempt): void {
  applyReviewComplete(userId, [attempt]);
}

export function startReviewSession(userId: string): Session {
  const records = recordsFor(userId);
  const due = duePositionIds(records);
  if (due.length === 0) {
    throw new ApiError('No positions due for review', HTTP_STATUS.BAD_REQUEST);
  }
  return createSession(userId, 'REVIEW', due);
}

export function toggleFavorite(userId: string, positionId: string): ReviewItem {
  const records = ensureUserRecords(userId);
  if (!(positionId in records)) {
    records[positionId] = record(null);
  }
  const rec = records[positionId];
  rec.savedByUser = !rec.savedByUser;
  syncReviewCounts(userId);
  return toItem(positionId, rec);
}
