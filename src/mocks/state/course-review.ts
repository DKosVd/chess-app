import {
  DEFAULT_QUIZ_TIMING,
  MAX_REQUIRED_ATTEMPTS,
  MIN_REQUIRED_ATTEMPTS,
  normalizeQuizDepthMoves,
  normalizeQuizTiming,
  type CourseProgress,
  type CourseVariation,
  type CourseVariationAttemptRequest,
  type CourseReviewItem,
  type CourseReviewPage,
  type UserCourseSettings,
  type VariationProgress,
  type VariationStatus,
} from '@/api/catalog';
import { COURSE_PAGES } from '@/mocks/data/catalog';
import { ApiError } from '@/lib/api';
import { HTTP_STATUS } from '@/constants';




const DEFAULT_REQUIRED_ATTEMPTS = 2;

const DEFAULT_SETTINGS: UserCourseSettings = {
  requiredAttempts: DEFAULT_REQUIRED_ATTEMPTS,
  quizTiming: DEFAULT_QUIZ_TIMING,
  quizDepthMoves: null,
};

const LADDER_STEP_DAYS = 7;

interface UserCourseState {
  
  settings: Record<string, UserCourseSettings>;
  
  variations: Record<string, VariationProgress>;
  
  resetCourses: Set<string>;
}

const courseState: Record<string, UserCourseState> = {};

function stateOf(userId: string): UserCourseState {
  courseState[userId] ??= { settings: {}, variations: {}, resetCourses: new Set() };
  return courseState[userId];
}


export function resetCourseReviewState(): void {
  for (const key of Object.keys(courseState)) delete courseState[key];
}


function seeded(variationId: string): VariationProgress | undefined {
  return COURSE_PAGES.flatMap((page) => page.progress.variations).find(
    (item) => item.variationId === variationId,
  );
}


function courseOfVariation(variationId: string): string | undefined {
  return COURSE_PAGES.find((page) =>
    page.chapters.some((chapter) =>
      chapter.variations.some((variation) => variation.id === variationId),
    ),
  )?.id;
}


export function resetCourseProgress(userId: string, courseId: string): void {
  if (!COURSE_PAGES.some((page) => page.id === courseId)) {
    throw new ApiError('Course not found', HTTP_STATUS.NOT_FOUND);
  }
  const state = stateOf(userId);
  for (const variation of courseLines(courseId)) delete state.variations[variation.id];
  state.resetCourses.add(courseId);
}


function withDue(progress: VariationProgress): VariationProgress {
  if (progress.status !== 'SCHEDULED') return progress;
  const at = progress.nextReviewAt ?? null;
  const due = at !== null && new Date(at).getTime() <= Date.now();
  return { ...progress, status: due ? 'READY' : 'SCHEDULED' };
}


export function variationProgressOf(
  variationId: string,
  userId?: string,
): VariationProgress | null {
  const state = userId ? stateOf(userId) : undefined;
  const recorded = state?.variations[variationId];
  const reset = state?.resetCourses.has(courseOfVariation(variationId) ?? '') ?? false;
  const progress = recorded ?? (reset ? undefined : seeded(variationId));
  return progress ? withDue(progress) : null;
}


function courseLines(courseId: string): CourseVariation[] {
  const page = COURSE_PAGES.find((item) => item.id === courseId);
  return page ? page.chapters.flatMap((chapter) => chapter.variations) : [];
}


export function dueCountOf(courseId: string, userId?: string): number {
  return courseLines(courseId).filter((variation) => {
    const status = variationProgressOf(variation.id, userId)?.status;
    return status === 'LEARNING' || status === 'READY';
  }).length;
}


export function learnedCountOf(variations: readonly CourseVariation[], userId?: string): number {
  return variations.filter((variation) => {
    const status = variationProgressOf(variation.id, userId)?.status;
    return status !== undefined && status !== 'LEARNING';
  }).length;
}


function queueRank(status: VariationStatus): number {
  return status === 'LEARNING' ? 0 : 1;
}


export function courseProgressOf(courseId: string, userId?: string): CourseProgress {
  const seed = COURSE_PAGES.find((item) => item.id === courseId)?.progress;
  const reset = userId ? stateOf(userId).resetCourses.has(courseId) : false;
  const variations = courseLines(courseId).flatMap((variation) => {
    const progress = variationProgressOf(variation.id, userId);
    return progress ? [progress] : [];
  });
  return {
    courseId,
    
    
    learned: reset ? 0 : (seed?.learned ?? 0),
    total: seed?.total ?? courseLines(courseId).length,
    due: dueCountOf(courseId, userId),
    percent: reset ? 0 : (seed?.percent ?? 0),
    variations,
  };
}


export function courseReviewPage(
  userId: string,
  courseId: string,
  page = 1,
  pageSize = 20,
): CourseReviewPage {
  const items: CourseReviewItem[] = courseLines(courseId).flatMap((variation) => {
    const progress = variationProgressOf(variation.id, userId);
    if (!progress) return [];
    if (progress.status !== 'LEARNING' && progress.status !== 'READY') return [];
    return [{ variation, progress }];
  });
  items.sort((a, b) => queueRank(a.progress.status) - queueRank(b.progress.status));

  const safePage = Math.max(1, Math.floor(page));
  const safeSize = Math.min(50, Math.max(1, Math.floor(pageSize)));
  const start = (safePage - 1) * safeSize;
  return {
    items: items.slice(start, start + safeSize),
    page: safePage,
    pageSize: safeSize,
    total: items.length,
  };
}


export function courseSettingsOf(userId: string, courseId: string): UserCourseSettings {
  return stateOf(userId).settings[courseId] ?? { ...DEFAULT_SETTINGS };
}


export function saveCourseSettings(
  userId: string,
  courseId: string,
  settings: UserCourseSettings,
): UserCourseSettings {
  const current = courseSettingsOf(userId, courseId);
  const requested = Math.round(settings.requiredAttempts);
  const saved: UserCourseSettings = {
    requiredAttempts: Math.min(MAX_REQUIRED_ATTEMPTS, Math.max(MIN_REQUIRED_ATTEMPTS, requested)),
    quizTiming:
      settings.quizTiming === undefined
        ? current.quizTiming
        : normalizeQuizTiming(settings.quizTiming),
    quizDepthMoves:
      settings.quizDepthMoves === undefined
        ? (current.quizDepthMoves ?? null)
        : normalizeQuizDepthMoves(settings.quizDepthMoves),
  };
  stateOf(userId).settings[courseId] = saved;
  return saved;
}


export function recordVariationAttempt(
  userId: string,
  courseId: string,
  variationId: string,
  attempt: CourseVariationAttemptRequest,
): VariationProgress {
  
  if (!courseLines(courseId).some((line) => line.id === variationId)) {
    throw new ApiError('Variation not found', HTTP_STATUS.NOT_FOUND);
  }
  const current = variationProgressOf(variationId, userId);
  const state = stateOf(userId);
  const trained = (current ?? { status: 'LEARNING' as VariationStatus }).trainedCount ?? 0;
  const failures = current?.failures ?? 0;
  const streak = current?.independentSolves ?? 0;

  
  if (current?.status === 'SCHEDULED' && !isDue(current.nextReviewAt ?? null)) {
    return current;
  }

  const next: VariationProgress = {
    variationId,
    status: current?.status ?? 'LEARNING',
    trainedCount: trained + 1,
    lastTrainedAt: new Date().toISOString(),
    nextReviewAt: current?.nextReviewAt ?? null,
    failures,
    independentSolves: streak,
  };

  if (attempt.correct) {
    next.independentSolves = streak + 1;
    if (next.independentSolves >= courseSettingsOf(userId, courseId).requiredAttempts) {
      next.status = 'SCHEDULED';
      next.nextReviewAt = new Date(Date.now() + LADDER_STEP_DAYS * 86_400_000).toISOString();
    } else {
      next.status = 'LEARNING';
    }
  } else {
    
    next.independentSolves = 0;
    next.failures = failures + 1;
    next.status = 'LEARNING';
    next.nextReviewAt = null;
  }

  state.variations[variationId] = next;
  return withDue(next);
}


function isDue(nextReviewAt: string | null): boolean {
  return nextReviewAt !== null && new Date(nextReviewAt).getTime() <= Date.now();
}
