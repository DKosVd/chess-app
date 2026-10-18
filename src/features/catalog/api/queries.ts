import { queryOptions } from '@tanstack/react-query';
import { catalogApi, type CourseFilters } from '@/api/catalog';
import { mediaApi } from '@/api/media';
import {
  CHAPTER_PAGE_SIZE,
  COURSE_PAGE_SIZE,
  COURSE_REVIEW_PAGE_SIZE,
  courseFiltersKey,
} from '@/features/catalog/constants';


export const catalogKeys = {
  all: ['catalog'] as const,
  
  courses: (userId: string | undefined, page: number, filters: CourseFilters) =>
    ['catalog', 'courses', userId, page, COURSE_PAGE_SIZE, courseFiltersKey(filters)] as const,
  course: (id: string | undefined, userId: string | undefined) =>
    ['catalog', 'course', id, userId] as const,
  
  chapter: (
    courseId: string | undefined,
    chapterId: string | null,
    userId: string | undefined,
    page: number,
  ) => ['catalog', 'chapter', courseId, chapterId, userId, page] as const,
  
  chaptersOfCourse: (courseId: string | undefined) => ['catalog', 'chapter', courseId] as const,
  ideas: (userId: string | undefined) => ['catalog', 'ideas', userId] as const,
  ideaOfToday: (date: string, userId: string | undefined) =>
    ['catalog', 'ideaOfToday', date, userId] as const,
  masterGames: (userId: string | undefined) => ['catalog', 'masterGames', userId] as const,
  masterGame: (id: string | null, userId: string | undefined) =>
    ['catalog', 'masterGame', id, userId] as const,
  
  media: (id: string) => ['catalog', 'media', id] as const,
  
  progress: (id: string | undefined, userId: string | undefined) =>
    ['catalog', 'courseProgress', id, userId] as const,
  
  courseReview: (id: string | undefined, userId: string | undefined, page: number) =>
    ['catalog', 'courseReview', id, userId, page, COURSE_REVIEW_PAGE_SIZE] as const,
  
  courseSettings: (id: string | undefined, userId: string | undefined) =>
    ['catalog', 'courseSettings', id, userId] as const,
  
  courseExplorer: (id: string | undefined, fen: string) =>
    ['catalog', 'courseExplorer', id, fen] as const,
};


export function catalogCoursesQueryOptions(
  userId: string | undefined,
  page: number,
  filters: CourseFilters = {},
) {
  return queryOptions({
    queryKey: catalogKeys.courses(userId, page, filters),
    queryFn: () => catalogApi.listCourses(page, COURSE_PAGE_SIZE, filters),
    enabled: Boolean(userId),
    staleTime: 60_000,
    placeholderData: (previous) => previous,
  });
}


export function catalogCourseQueryOptions(id: string | undefined, userId: string | undefined) {
  return queryOptions({
    queryKey: catalogKeys.course(id, userId),
    queryFn: () => catalogApi.getCourse(id as string),
    enabled: Boolean(userId && id),
    staleTime: 60_000,
  });
}


export function courseProgressQueryOptions(
  id: string | undefined,
  userId: string | undefined,
  allowed: boolean,
) {
  return queryOptions({
    queryKey: catalogKeys.progress(id, userId),
    queryFn: () => catalogApi.getCourseProgress(id as string),
    enabled: Boolean(userId && id && allowed),
    staleTime: 60_000,
  });
}


export function courseReviewQueryOptions(
  id: string | undefined,
  userId: string | undefined,
  allowed: boolean,
  page = 1,
) {
  return queryOptions({
    queryKey: catalogKeys.courseReview(id, userId, page),
    queryFn: () => catalogApi.getCourseReview(id as string, page, COURSE_REVIEW_PAGE_SIZE),
    enabled: Boolean(userId && id && allowed),
    staleTime: 30_000,
  });
}


export function courseSettingsQueryOptions(
  id: string | undefined,
  userId: string | undefined,
  allowed: boolean,
) {
  return queryOptions({
    queryKey: catalogKeys.courseSettings(id, userId),
    queryFn: () => catalogApi.getCourseSettings(id as string),
    enabled: Boolean(userId && id && allowed),
    staleTime: 60_000,
  });
}


export function mediaQueryOptions(id: string) {
  return queryOptions({
    queryKey: catalogKeys.media(id),
    queryFn: () => mediaApi.get(id),
    staleTime: 60_000,
  });
}


export function catalogChapterQueryOptions(
  courseId: string | undefined,
  chapterId: string | null,
  userId: string | undefined,
  page: number,
) {
  return queryOptions({
    queryKey: catalogKeys.chapter(courseId, chapterId, userId, page),
    queryFn: () =>
      catalogApi.getCourseChapter(courseId as string, chapterId as string, page, CHAPTER_PAGE_SIZE),
    enabled: Boolean(userId && courseId && chapterId),
    staleTime: 60_000,
    
    
    placeholderData: (previous, previousQuery) =>
      previousQuery?.queryKey[3] === chapterId ? previous : undefined,
  });
}


export function catalogIdeaOfTodayQueryOptions(date: string, userId: string | undefined) {
  return queryOptions({
    queryKey: catalogKeys.ideaOfToday(date, userId),
    queryFn: () => catalogApi.ideaOfToday(date),
    enabled: Boolean(userId),
    staleTime: 60_000,
    retry: false,
  });
}


export function catalogIdeasQueryOptions(userId: string | undefined) {
  return queryOptions({
    queryKey: catalogKeys.ideas(userId),
    queryFn: () => catalogApi.listIdeas(),
    enabled: Boolean(userId),
    staleTime: 60_000,
  });
}


export function catalogMasterGamesQueryOptions(userId: string | undefined) {
  return queryOptions({
    queryKey: catalogKeys.masterGames(userId),
    queryFn: () => catalogApi.listMasterGames(),
    enabled: Boolean(userId),
    staleTime: 60_000,
  });
}


export function catalogMasterGameQueryOptions(id: string | null, userId: string | undefined) {
  return queryOptions({
    queryKey: catalogKeys.masterGame(id, userId),
    queryFn: () => catalogApi.getMasterGame(id as string),
    enabled: Boolean(userId && id),
    staleTime: 60_000,
  });
}


export function courseExplorerQueryOptions(courseId: string | undefined, fen: string) {
  return queryOptions({
    queryKey: catalogKeys.courseExplorer(courseId, fen),
    queryFn: () => catalogApi.exploreCourse(courseId as string, fen),
    enabled: Boolean(courseId),
    staleTime: 30_000,
    retry: false,
  });
}
