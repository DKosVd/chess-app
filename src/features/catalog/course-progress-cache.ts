


export interface VariationTraining {
  trainedCount: number;
  lastTrainedAt: string;
  lastPerfect: boolean;
}


export type CourseVariationProgress = Record<string, VariationTraining>;


export type CourseProgressCache = Record<string, CourseVariationProgress>;


export function courseProgressKey(userId: string): string {
  return `ctp.courseProgress.v1.${userId}`;
}


function isVariationTraining(value: unknown): value is VariationTraining {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  const rec = value as Record<string, unknown>;
  return (
    typeof rec.trainedCount === 'number' &&
    Number.isFinite(rec.trainedCount) &&
    typeof rec.lastTrainedAt === 'string' &&
    typeof rec.lastPerfect === 'boolean'
  );
}


export function readCourseProgressCache(userId: string | undefined): CourseProgressCache {
  if (!userId) return {};
  try {
    const raw = localStorage.getItem(courseProgressKey(userId));
    if (!raw) return {};
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};

    const result: CourseProgressCache = {};
    for (const [courseId, courseRaw] of Object.entries(parsed)) {
      if (!courseRaw || typeof courseRaw !== 'object' || Array.isArray(courseRaw)) continue;
      const course: CourseVariationProgress = {};
      for (const [variationId, rec] of Object.entries(courseRaw)) {
        if (isVariationTraining(rec)) course[variationId] = rec;
      }
      if (Object.keys(course).length > 0) result[courseId] = course;
    }
    return result;
  } catch {
    return {};
  }
}


export function persistCourseProgress(userId: string, cache: CourseProgressCache): void {
  try {
    localStorage.setItem(courseProgressKey(userId), JSON.stringify(cache));
  } catch {
    
  }
}


export function trainedVariationCount(courseId: string, cache: CourseProgressCache): number {
  const course = cache[courseId] ?? {};
  return Object.values(course).filter((v) => v.trainedCount > 0).length;
}


export function trainingOf(
  cache: CourseProgressCache,
  courseId: string,
  variationId: string,
): VariationTraining | undefined {
  return cache[courseId]?.[variationId];
}
