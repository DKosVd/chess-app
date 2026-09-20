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



interface ReviewRecord {
  reviewStatus: ReviewStatus;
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

function record(reviewStatus: ReviewStatus, over: Partial<ReviewRecord> = {}): ReviewRecord {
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
    'aaaaaaaa-bbbb-4ccc-8ddd-111111111111': record('DUE', {
      timesSeen: 3,
      failures: 1,
      nextReviewAt: isoDaysFromNow(0),
    }),
    'aaaaaaaa-bbbb-4ccc-8ddd-222222222222': record('DUE', {
      timesSeen: 2,
      hintsUsed: 1,
      nextReviewAt: isoDaysFromNow(0),
    }),
    'aaaaaaaa-bbbb-4ccc-8ddd-333333333333': record('LEARNING', {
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
    'aaaaaaaa-bbbb-4ccc-8ddd-111111111111': record('DUE', {
      nextReviewAt: isoDaysFromNow(0),
    }),
    'aaaaaaaa-bbbb-4ccc-8ddd-333333333333': record('LEARNING', {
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


function playNowFor(r: ReviewRecord): boolean {
  const inQueue = r.reviewStatus === 'DUE' || r.reviewStatus === 'LEARNING';
  return inQueue && isDue(r);
}

function toItem(positionId: string, r: ReviewRecord, log = false): ReviewItem {
  const pos = DEMO_POSITIONS.find((p) => p.id === positionId);
  const fen = pos?.fen ?? EMPTY_FEN;
  return {
    positionId,
    reviewStatus: r.reviewStatus,
    playNow: playNowFor(r),
    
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
    category: pos?.category ?? 'TACTICS',
    topic: pos?.topic ?? '',
    questionTitle: pos?.questionTitle ?? '',
    editorialRating: pos?.editorialRating ?? 0,
    themeId: null,
    difficulty: 1,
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
    reviewStatus: 'NONE',
    playNow: false,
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
    category: 'TACTICS',
    topic,
    questionTitle: topic,
    editorialRating: card.rating,
    themeId: null,
    difficulty: 1,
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
  switch (filter) {
    case 'ALL':
    case 'HISTORY':
      return true;
    case 'PLAY_NOW':
      return playNowFor(r);
    case 'ERRORS':
      return r.failures > 0;
    case 'DUE':
      return r.reviewStatus === 'DUE';
    case 'LEARNING':
      return r.reviewStatus === 'LEARNING';
    case 'WITH_HELP':
      return r.hintsUsed > 0;
    case 'MASTERED':
      return r.reviewStatus === 'MASTERED';
    case 'FAVORITES':
      return r.savedByUser;
  }
}

function duePositionIds(records: UserReviews): string[] {
  return Object.entries(records)
    .filter(([, r]) => r.reviewStatus === 'DUE')
    .map(([id]) => id);
}


export function learningQueueFor(userId: string): LearningQueueItem[] {
  const records = recordsFor(userId);
  return DEMO_POSITION_IDS.flatMap((positionId) => {
    const rec = records[positionId];
    if (!rec || (rec.reviewStatus !== 'DUE' && rec.reviewStatus !== 'LEARNING')) return [];
    return [
      {
        positionId,
        reviewStatus: rec.reviewStatus,
        playNow: playNowFor(rec),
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


function nextAfterClean(status: ReviewStatus): ReviewStatus {
  switch (status) {
    case 'DUE':
      return 'LEARNING';
    case 'LEARNING':
      return 'MASTERED';
    case 'MASTERED':
      return 'MASTERED';
    case 'NONE':
      return 'LEARNING';
  }
}


function applyReviewComplete(userId: string | null, attempts: SessionAttempt[]): void {
  if (!userId) return;
  const records = recordsFor(userId);
  if (Object.keys(records).length === 0) return;
  for (const a of attempts) {
    const rec = records[a.positionId];
    if (!rec) continue;
    rec.timesSeen += 1;
    const clean = a.result === 'SOLVED';
    const helped = a.result === 'SOLVED_AFTER_ERROR' || a.result === 'SOLVED_WITH_HELP';
    if (clean) {
      rec.independentSolves += 1;
      rec.reviewStatus = nextAfterClean(rec.reviewStatus);
    } else if (helped) {
      rec.reviewStatus = 'LEARNING';
    } else {
      
      rec.reviewStatus = 'DUE';
    }
    if (a.hadError) rec.failures += 1;
    if (a.hintPieceUsed || a.hintMoveUsed) rec.hintsUsed += 1;
    if (rec.reviewStatus === 'MASTERED') {
      rec.masteredAt = new Date().toISOString();
      rec.nextReviewAt = null;
    } else if (rec.reviewStatus === 'DUE') {
      rec.nextReviewAt = isoDaysFromNow(0);
    } else {
      rec.nextReviewAt = isoDaysFromNow(1);
    }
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
    duePlayNowCount: rows.filter((r) => r.reviewStatus === 'DUE' && isDue(r)).length,
    learningPlayNowCount: rows.filter((r) => r.reviewStatus === 'LEARNING' && isDue(r)).length,
    dueCount: rows.filter((r) => r.reviewStatus === 'DUE').length,
    learningCount: rows.filter((r) => r.reviewStatus === 'LEARNING').length,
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
    records[positionId] = record('NONE');
  }
  const rec = records[positionId];
  rec.savedByUser = !rec.savedByUser;
  syncReviewCounts(userId);
  return toItem(positionId, rec);
}
