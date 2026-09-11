import { ApiError } from '@/lib/api';
import { HTTP_STATUS } from '@/constants';
import type { PlayBucket, ReviewFilter, ReviewItem, ReviewStatus } from '@/api/review';
import type { Session, SessionAttempt } from '@/api/session';
import { DEMO_POSITIONS, DEMO_POSITION_IDS } from '@/mocks/data/positions';
import { registerSessionEffect, createSession } from './sessions';
import { setDueReviewCount } from './progress';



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
reviewStore[LITE_ID] = liteProfile();
reviewStore[PRO_ID] = proProfile();

function recordsFor(userId: string): UserReviews {
  return reviewStore[userId] ?? {};
}

function ensureUserRecords(userId: string): UserReviews {
  if (!reviewStore[userId]) reviewStore[userId] = {};
  return reviewStore[userId];
}


function playBucketFor(r: ReviewRecord): PlayBucket {
  const ready = r.nextReviewAt !== null && new Date(r.nextReviewAt).getTime() <= Date.now();
  if (r.reviewStatus === 'DUE') return ready ? 'DUE_PLAY_NOW' : 'WAITING';
  if (r.reviewStatus === 'LEARNING') return ready ? 'LEARNING_PLAY_NOW' : 'WAITING';
  if (r.reviewStatus === 'MASTERED') return 'MASTERED';
  return 'NONE';
}


const SVG_GLYPH: Record<string, string> = {
  k: '♚',
  q: '♛',
  r: '♜',
  b: '♝',
  n: '♞',
  p: '♟',
};

const SVG_CELL = 12;


function boardSvgOf(fen: string): string {
  const rows = (fen.split(' ')[0] ?? '').split('/');
  const parts: string[] = [];

  
  for (let rank = 0; rank < 8; rank += 1) {
    for (let file = 0; file < 8; file += 1) {
      const light = (file + rank) % 2 === 0;
      parts.push(
        `<rect x="${file * SVG_CELL}" y="${rank * SVG_CELL}" width="${SVG_CELL}" height="${SVG_CELL}" fill="${light ? '#f0d9b5' : '#b58863'}"/>`,
      );
    }
  }

  rows.forEach((row, rank) => {
    let file = 0;
    for (const char of row) {
      if (char >= '1' && char <= '8') {
        file += Number(char);
        continue;
      }
      const isWhite = char === char.toUpperCase();
      const x = file * SVG_CELL + SVG_CELL / 2;
      const y = rank * SVG_CELL + SVG_CELL / 2 + 1;
      
      parts.push(
        `<text x="${x}" y="${y}" font-size="10" text-anchor="middle" dominant-baseline="middle" fill="${isWhite ? '#f8fafc' : '#111827'}" stroke="${isWhite ? '#111827' : '#f8fafc'}" stroke-width="0.5">${SVG_GLYPH[char.toLowerCase()] ?? ''}</text>`,
      );
      file += 1;
    }
  });
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96" width="96" height="96">${parts.join('')}</svg>`;
}

function toItem(positionId: string, r: ReviewRecord): ReviewItem {
  const pos = DEMO_POSITIONS.find((p) => p.id === positionId);
  const fen = pos?.fen ?? '8/8/8/8/8/8/8/8 w - - 0 1';
  return {
    positionId,
    reviewStatus: r.reviewStatus,
    playBucket: playBucketFor(r),
    boardSvg: boardSvgOf(fen),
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
  };
}

function matches(r: ReviewRecord, filter: ReviewFilter): boolean {
  const bucket = playBucketFor(r);
  switch (filter) {
    case 'ALL':
      return true;
    case 'DUE':
      return r.reviewStatus === 'DUE';
    case 'DUE_PLAY_NOW':
      return bucket === 'DUE_PLAY_NOW';
    case 'LEARNING_PLAY_NOW':
      return bucket === 'LEARNING_PLAY_NOW';
    case 'WAITING':
      return bucket === 'WAITING';
    case 'ERRORS':
      return r.failures > 0;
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

function syncDueCount(userId: string, records: UserReviews): void {
  setDueReviewCount(userId, duePositionIds(records).length);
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
  syncDueCount(userId, records);
}


registerSessionEffect(({ userId, type, attempts }) => {
  if (type === 'REVIEW') applyReviewComplete(userId, attempts);
});

export function listReviews(userId: string, filter: ReviewFilter = 'ALL'): ReviewItem[] {
  const records = recordsFor(userId);
  return DEMO_POSITION_IDS.filter((id) => id in records && matches(records[id], filter)).map((id) =>
    toItem(id, records[id]),
  );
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
  syncDueCount(userId, records);
  return toItem(positionId, rec);
}
