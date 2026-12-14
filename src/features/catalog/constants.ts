import {
  COURSE_FILTER_PARAM,
  COURSE_KINDS,
  DEFAULT_QUIZ_TIMING,
  courseFilterParams,
  type CourseChapter,
  type CourseFilters,
  type CourseKind,
  type CoursePage,
} from '@/api/catalog';
import { BOARD_ANIMATION_MS } from '@/features/board/constants';
import { LIMITS } from '@/features/access/constants';
import { fill } from '@/lib/fill';
import { pluralForm } from '@/lib/plural';
import { ROUTES } from '@/routes';
import { STR } from '@/ui/strings';




export const COURSE_PAGE_SIZE = 12;


export function isAfterLearn(timing: string | null | undefined): boolean {
  const normalized = (timing ?? DEFAULT_QUIZ_TIMING).replace(/[^a-z]/gi, '').toUpperCase();
  return normalized === 'AFTERLEARN';
}


export const COURSE_REVIEW_PAGE_SIZE = 20;


export const CHAPTER_PAGE_SIZE = 50;


export const CATALOG_PGN_MAX_CHARS = 50_000;


export const LINE_STEP_MS = BOARD_ANIMATION_MS * 2;


export const DEMO_GAP_MS = BOARD_ANIMATION_MS * 2;


export const HINT_SHOW_MS = BOARD_ANIMATION_MS * 5;


export function courseHref(courseId: string): string {
  return ROUTES.course.replace(':id', courseId);
}


export function courseChapterHref(courseId: string, chapterId: string): string {
  return ROUTES.courseChapter
    .replace(':id', encodeURIComponent(courseId))
    .replace(':chapterId', encodeURIComponent(chapterId));
}


export function courseExplorerHref(courseId: string): string {
  return ROUTES.courseExplorer.replace(':id', encodeURIComponent(courseId));
}


export const COURSE_LINE_PARAM = 'line';


export function courseLineHref(courseId: string, chapterId: string, lineId: string): string {
  const params = new URLSearchParams({ [COURSE_LINE_PARAM]: lineId });
  return `${courseChapterHref(courseId, chapterId)}?${params.toString()}`;
}


export function lineFromSearch(search: string): string | null {
  return new URLSearchParams(search).get(COURSE_LINE_PARAM);
}


export function chapterOfCourse(
  course: CoursePage,
  chapterId: string | undefined,
): CourseChapter | undefined {
  return course.chapters.find((chapter) => chapter.id === chapterId);
}


export function learnedLinesOf(course: {
  progressPercent?: number | null;
  variationCount?: number | null;
}): number | null {
  const percent = course.progressPercent;
  const total = course.variationCount;
  if (typeof percent !== 'number' || !Number.isFinite(percent)) return null;
  if (typeof total !== 'number' || !Number.isFinite(total) || total <= 0) return null;
  const learned = Math.round((Math.min(100, Math.max(0, percent)) / 100) * total);
  return Math.min(total, learned);
}


export function chapterProgressLabel(chapter: CourseChapter): string {
  const total = chapter.variationCount ?? chapter.variations.length;
  if (chapter.learnedCount == null) {
    return `${total} ${pluralForm(total, STR.course.metaVariationsForms)}`;
  }
  return fill(STR.course.chapterLearned, {
    learned: String(chapter.learnedCount),
    total: String(total),
  });
}


export function chapterLearnedPercent(chapter: CourseChapter): number | null {
  if (chapter.learnedCount == null) return null;
  const total = chapter.variationCount ?? chapter.variations.length;
  if (total <= 0) return null;
  const percent = Math.round((chapter.learnedCount / total) * 100);
  return Math.min(100, Math.max(0, percent));
}


export const COURSE_CARD_TITLE_LINE = 'text-[24px] leading-tight';


export const COURSE_CARD_TEXT_LINE = 'text-[16px] leading-snug';


export const COURSE_CARD_TITLE_BOX = `${COURSE_CARD_TITLE_LINE} line-clamp-2`;

export const COURSE_CARD_TEXT_BOX = `${COURSE_CARD_TEXT_LINE} line-clamp-3`;


export const CHAPTER_CARD_TITLE_LINE = 'text-[17px] leading-tight';

export const CHAPTER_CARD_TEXT_LINE = 'text-[15px] leading-snug';


export const CHAPTER_CARD_TITLE_BOX = `${CHAPTER_CARD_TITLE_LINE} line-clamp-2 min-h-[2.5em]`;

export const CHAPTER_CARD_TEXT_BOX = `${CHAPTER_CARD_TEXT_LINE} line-clamp-2 min-h-[2.75em]`;



export const CHAPTER_PROGRESS_BOX = 'w-24';


export const COURSE_CARD_COVER_BOX =
  'rounded-lg max-sm:w-full sm:w-[38%] sm:max-w-[310px] sm:min-w-[220px] sm:shrink-0 sm:self-center';


export const CARD_GRID = 'grid gap-4 lg:grid-cols-2';


export const COURSE_CARD_GRID =
  'grid grid-cols-[repeat(auto-fit,minmax(min(30rem,100%),1fr))] gap-5';


export const COURSE_DESCRIPTION_BOX = 'line-clamp-2';


export const COURSE_DESCRIPTION_TOGGLE_CHARS = 150;


export function descriptionNeedsToggle(text: string): boolean {
  return text.length > COURSE_DESCRIPTION_TOGGLE_CHARS;
}


export const CATALOG_SECTION_TITLE =
  'text-[24px] leading-tight font-bold tracking-[-0.01em] text-ink sm:text-[36px]';


export const COURSE_PILL =
  'inline-flex h-10 shrink-0 items-center gap-2.5 rounded-full px-4 text-[18px] font-medium transition-colors focus-visible:ring-2 focus-visible:ring-accent-edge focus-visible:outline-none';
export const COURSE_PILL_IDLE = 'bg-surface-2 text-ink-2 hover:bg-surface-3 hover:text-ink';
export const COURSE_PILL_ACTIVE = 'bg-accent-text text-accent-ink hover:bg-accent-text';


export const COURSE_PILL_OPTION =
  'flex w-full items-center justify-between gap-3 rounded-md px-3 py-2 text-left text-[15px] transition-colors focus-visible:ring-2 focus-visible:ring-accent-edge focus-visible:outline-none';
export const COURSE_PILL_OPTION_IDLE = 'text-ink-2 hover:bg-surface hover:text-ink';
export const COURSE_PILL_OPTION_ACTIVE = 'bg-surface text-ink';


export const COURSE_META_CHIP =
  'inline-flex h-[29px] min-w-0 items-center gap-1.5 rounded-full bg-surface-2 px-2.5 text-[14px] leading-none font-semibold text-ink-2';


export const IDEA_DAY_ROW = 'border-accent-edge bg-accent-soft';


export const IDEA_DAY_MARK = 'bg-surface text-accent-text';


export function ideaHref(ideaId: string): string {
  return ROUTES.catalogIdea.replace(':id', encodeURIComponent(ideaId));
}


export function gameHref(gameId: string): string {
  return ROUTES.catalogGame.replace(':id', encodeURIComponent(gameId));
}


export const CATALOG_TAB_PARAM = 'tab';


export const COURSE_REVIEW_LINE_PARAM = 'line';


export function courseReviewHref(courseId: string, lineId?: string | null): string {
  const href = ROUTES.courseReview.replace(':id', encodeURIComponent(courseId));
  if (!lineId) return href;
  return `${href}?${new URLSearchParams({ [COURSE_REVIEW_LINE_PARAM]: lineId }).toString()}`;
}


export function courseReviewLineFromSearch(search: string): string | null {
  return new URLSearchParams(search).get(COURSE_REVIEW_LINE_PARAM);
}


export const CATALOG_TABS = ['courses', 'ideas', 'games'] as const;

export type CatalogTabId = (typeof CATALOG_TABS)[number];


export function catalogTabHref(tab: CatalogTabId): string {
  return catalogHref(tab);
}


export function catalogHref(tab: CatalogTabId, filters: CourseFilters = {}): string {
  const params = new URLSearchParams({ [CATALOG_TAB_PARAM]: tab });
  for (const [name, value] of courseFilterParams(filters)) params.set(name, value);
  return `${ROUTES.catalog}?${params.toString()}`;
}


export function courseFiltersFromSearch(search: string): CourseFilters {
  const params = new URLSearchParams(search);
  const premium = params.get(COURSE_FILTER_PARAM.premium);
  const kind = params.get(COURSE_FILTER_PARAM.kind);
  const inProgress = params.get(COURSE_FILTER_PARAM.inProgress);
  return {
    ...(premium === 'true' || premium === 'false' ? { premium: premium === 'true' } : {}),
    ...(COURSE_KINDS.some((known) => known === kind) ? { kind: kind as CourseKind } : {}),
    ...(inProgress === 'true' || inProgress === 'false'
      ? { inProgress: inProgress === 'true' }
      : {}),
  };
}


export function hasCourseFilters(filters: CourseFilters): boolean {
  return (
    filters.premium !== undefined || filters.kind !== undefined || filters.inProgress !== undefined
  );
}


export function courseFiltersKey(filters: CourseFilters): string {
  return courseFilterParams(filters).toString();
}


export function tabFromSearch(search: string): CatalogTabId {
  const value = new URLSearchParams(search).get(CATALOG_TAB_PARAM);
  return CATALOG_TABS.find((tab) => tab === value) ?? 'courses';
}


export function hasCatalogTab(search: string): boolean {
  const value = new URLSearchParams(search).get(CATALOG_TAB_PARAM);
  return CATALOG_TABS.some((tab) => tab === value);
}


export function isCatalogId(value: string | undefined): value is string {
  return typeof value === 'string' && /^[0-9a-f]{8}-[0-9a-f-]{20,40}$/i.test(value);
}


export function courseIsLearned(progressPercent: number): boolean {
  return progressPercent >= 100;
}


export function courseKindLabel(kind: string): string {
  const labels = STR.catalog.kindLabels;
  return kind in labels ? labels[kind as keyof typeof labels] : kind;
}


export function courseColorLabel(color: string): string {
  const labels = STR.catalog.colorLabels;
  return color in labels ? labels[color as keyof typeof labels] : color;
}


export const FREE_IDEA_LIMIT = LIMITS.catalogIdeas;
export const FREE_MASTER_GAME_LIMIT = LIMITS.catalogGames;
