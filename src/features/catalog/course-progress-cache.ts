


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


export function readCourseProgressCache(userId: string | undefined): CourseProgressCache {
  if (!userId) return {};
  try {
    const raw = localStorage.getItem(courseProgressKey(userId));
    if (!raw) return {};
    const parsed = JSON.parse(raw) as unknown;
    return parsed && typeof parsed === 'object' ? (parsed as CourseProgressCache) : {};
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
