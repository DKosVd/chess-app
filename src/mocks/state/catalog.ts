import { DEFAULT_POSITION } from 'chess.js';
import type {
  CourseCardPage,
  CourseChapterPage,
  CourseExplorerMove,
  CourseExplorerResponse,
  CourseFilters,
  CoursePage,
  CourseVariation,
  Idea,
  MasterGame,
  MasterGameSummary,
} from '@/api/catalog';
import { ApiError } from '@/lib/api';
import { HTTP_STATUS } from '@/constants';
import { parsePgn, type PgnMove } from '@/lib/pgn';
import { normalizeFen } from '@/features/board/utils/chess-utils';
import { CATALOG_COURSE_CARDS, COURSE_PAGES } from '@/mocks/data/catalog';
import { IDEA_ARCHIVE } from '@/mocks/data/ideas';
import { MASTER_GAMES } from '@/mocks/data/master-games';
import { courseProgressOf, dueCountOf, learnedCountOf, variationProgressOf } from './course-review';



const pagesById = new Map<string, CoursePage>(COURSE_PAGES.map((p) => [p.id, p]));
const gamesById = new Map<string, MasterGame>(MASTER_GAMES.map((g) => [g.id, g]));


export function listCourseCards(
  page = 1,
  pageSize = 20,
  filters: CourseFilters = {},
  userId?: string,
): CourseCardPage {
  const cards = CATALOG_COURSE_CARDS.filter((c) => c.status === 'PUBLISHED')
    .map((card) => ({
      ...card,
      progressPercent: pagesById.get(card.id)?.progress.percent ?? card.progressPercent,
      dueCount: dueCountOf(card.id, userId),
      
      
    }))
    .filter((card) => {
      if (filters.premium !== undefined && card.premium !== filters.premium) return false;
      if (filters.kind && card.kind !== filters.kind) return false;
      if (filters.inProgress !== undefined && card.progressPercent > 0 !== filters.inProgress) {
        return false;
      }
      return true;
    });
  const safePage = Math.max(1, Math.floor(page));
  
  const safeSize = Math.min(50, Math.max(1, Math.floor(pageSize)));
  const start = (safePage - 1) * safeSize;
  return {
    items: cards.slice(start, start + safeSize),
    page: safePage,
    pageSize: safeSize,
    total: cards.length,
  };
}


export function coursePageOr404(id: string, userId?: string): CoursePage {
  const page = pagesById.get(id);
  if (!page) {
    throw new ApiError('Course not found', HTTP_STATUS.NOT_FOUND);
  }
  const chapters = page.chapters.map((chapter) => ({
    ...chapter,
    variationCount: chapter.variations.length,
    
    learnedCount: learnedCountOf(chapter.variations, userId),
    variations: [],
  }));
  return {
    ...page,
    dueCount: dueCountOf(id, userId),
    chapters,
    chapterPage: 1,
    chapterPageSize: chapters.length || 1,
    chapterTotal: chapters.length,
    
    
    progress: courseProgressOf(id, userId),
  };
}


export function courseChapterPageOr404(
  courseId: string,
  chapterId: string,
  page = 1,
  pageSize = 20,
  userId?: string,
): CourseChapterPage {
  const course = pagesById.get(courseId);
  const chapter = course?.chapters.find((item) => item.id === chapterId);
  if (!course || !chapter) {
    throw new ApiError('Course chapter not found', HTTP_STATUS.NOT_FOUND);
  }

  const safePage = Math.max(1, Math.floor(page));
  const safeSize = Math.min(50, Math.max(1, Math.floor(pageSize)));
  const start = (safePage - 1) * safeSize;
  return {
    id: chapter.id,
    courseId: course.id,
    title: chapter.title,
    description: chapter.description ?? null,
    videoId: chapter.videoId ?? null,
    video: chapter.video ?? null,
    coverUrl: chapter.coverUrl ?? null,
    variationCount: chapter.variations.length,
    
    
    learnedCount: learnedCountOf(chapter.variations, userId),
    items: chapter.variations
      .slice(start, start + safeSize)
      .map((variation) => withLearnedFlag(variation, userId)),
    page: safePage,
    pageSize: safeSize,
    total: chapter.variations.length,
  };
}


function withLearnedFlag(variation: CourseVariation, userId?: string): CourseVariation {
  const status = variationProgressOf(variation.id, userId)?.status;
  return { ...variation, learned: status ? status !== 'LEARNING' : null };
}


function positionKey(fen: string): string {
  return fen.split(' ').slice(0, 4).join(' ');
}


export function courseExplorerOr404(courseId: string, fen?: string): CourseExplorerResponse {
  const page = pagesById.get(courseId);
  if (!page) throw new ApiError('Course not found', HTTP_STATUS.NOT_FOUND);

  const start = normalizeFen(fen ?? DEFAULT_POSITION);
  if (!start) throw new ApiError('fen is not a position', HTTP_STATUS.BAD_REQUEST);
  const wanted = positionKey(start);

  const moves = new Map<string, CourseExplorerMove>();
  let lineCount = 0;

  for (const chapter of page.chapters) {
    for (const variation of chapter.variations) {
      const parsed = parsePgn(variation.pgn);
      if (!parsed.ok) continue;
      let reaches = false;

      const walk = (sequence: readonly PgnMove[]): void => {
        for (const move of sequence) {
          if (positionKey(move.before) === wanted) {
            reaches = true;
            const counted = moves.get(move.uci);
            moves.set(move.uci, {
              uci: move.uci,
              san: move.san,
              lines: (counted?.lines ?? 0) + 1,
              percent: 0,
            });
          }
          for (const alternative of move.variations) walk(alternative);
        }
      };

      walk(parsed.value.nodes);
      if (reaches) lineCount += 1;
    }
  }

  const list = [...moves.values()]
    .map((move) => ({
      ...move,
      percent: lineCount > 0 ? Math.round((move.lines / lineCount) * 100) : 0,
    }))
    .sort((left, right) => right.lines - left.lines || left.san.localeCompare(right.san));

  return { courseId, fen: start, lineCount, moves: list };
}


export function listIdeas(): Idea[] {
  return [...IDEA_ARCHIVE]
    .filter((i) => i.status === 'PUBLISHED')
    .sort((a, b) => (a.date < b.date ? 1 : -1));
}


export function ideaOfDateOr404(date: string): Idea {
  const idea = IDEA_ARCHIVE.find((i) => i.status === 'PUBLISHED' && i.date === date);
  if (!idea) {
    throw new ApiError('No idea for this date', HTTP_STATUS.NOT_FOUND);
  }
  return idea;
}


export function listMasterGameCards(): MasterGameSummary[] {
  return MASTER_GAMES.filter((g) => g.status === 'PUBLISHED').map(({ pgn: _pgn, ...card }) => card);
}


export function masterGameOr404(id: string): MasterGame {
  const game = gamesById.get(id);
  if (!game) {
    throw new ApiError('Master game not found', HTTP_STATUS.NOT_FOUND);
  }
  return game;
}
