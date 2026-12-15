import { request } from '@/lib/api';
import type { MediaRef } from '@/api/media';






export type CourseLineType = 'theoretic' | 'exercise' | 'repeat';

export interface CourseVariation {
  id: string;
  title: string;
  
  pgn: string;
  fen?: string | null;
  sideToMove?: string | null;
  text?: string | null;
  videoId?: string | null;
  
  video?: MediaRef | null;
  
  order?: number | null;
  
  learned?: boolean | null;
  
  type?: CourseLineType | null;
}


export interface CourseChapter {
  id: string;
  title: string;
  description?: string | null;
  videoId?: string | null;
  
  video?: MediaRef | null;
  coverUrl?: string | null;
  
  cover?: MediaRef | null;
  
  variationCount?: number;
  
  learnedCount?: number;
  variations: CourseVariation[];
}


export interface CourseChapterPage {
  id: string;
  courseId: string;
  title: string;
  description?: string | null;
  videoId?: string | null;
  
  video?: MediaRef | null;
  coverUrl?: string | null;
  
  cover?: MediaRef | null;
  variationCount?: number;
  
  learnedCount?: number;
  items: CourseVariation[];
  page: number;
  pageSize: number;
  total: number;
}


export interface CourseCard {
  id: string;
  title: string;
  description: string;
  authorName: string;
  kind: string;
  color: string;
  language: string;
  ratingMin: number | null;
  ratingMax: number | null;
  coverUrl: string | null;
  
  cover?: MediaRef | null;
  tags: string[];
  estimatedMinutes: number;
  premium: boolean;
  
  priceCents: number | null;
  chapterCount: number;
  variationCount: number;
  progressPercent: number;
  status: string;
  
  dueCount?: number;
  
  videoId?: string | null;
  
  video?: MediaRef | null;
}


export const COURSE_KINDS = ['OPENING', 'TACTICS', 'ENDGAME', 'STRATEGY', 'MIXED'] as const;

export type CourseKind = (typeof COURSE_KINDS)[number];


export interface CourseFilters {
  
  premium?: boolean;
  kind?: CourseKind;
  
  inProgress?: boolean;
}


export const COURSE_FILTER_PARAM = {
  premium: 'premium',
  kind: 'kind',
  inProgress: 'inProgress',
} as const;


export function courseFilterParams(filters: CourseFilters = {}): URLSearchParams {
  const params = new URLSearchParams();
  if (filters.premium !== undefined) {
    params.set(COURSE_FILTER_PARAM.premium, String(filters.premium));
  }
  if (filters.kind) params.set(COURSE_FILTER_PARAM.kind, filters.kind);
  if (filters.inProgress !== undefined) {
    params.set(COURSE_FILTER_PARAM.inProgress, String(filters.inProgress));
  }
  return params;
}


export interface CourseCardPage {
  items: CourseCard[];
  page: number;
  pageSize: number;
  total: number;
}


export const VARIATION_STATUSES = ['LEARNING', 'READY', 'SCHEDULED', 'MASTERED'] as const;

export type VariationStatus = (typeof VARIATION_STATUSES)[number];


export interface VariationProgress {
  variationId: string;
  status: VariationStatus;
  trainedCount?: number;
  lastTrainedAt?: string | null;
  
  nextReviewAt?: string | null;
  
  failures?: number;
  
  independentSolves?: number;
}


export interface CourseProgress {
  courseId: string;
  learned: number;
  total: number;
  due: number;
  percent: number;
  variations: VariationProgress[];
}


export interface UserCourseSettings {
  requiredAttempts: number;
  quizTiming?: CourseQuizTiming;
  quizDepthMoves?: number | null;
  
  autoNextRepetition?: boolean;
}


export const COURSE_QUIZ_TIMINGS = ['IMMEDIATE', 'AFTER_LEARN'] as const;

export type CourseQuizTiming = (typeof COURSE_QUIZ_TIMINGS)[number];


export const DEFAULT_QUIZ_TIMING: CourseQuizTiming = 'AFTER_LEARN';


export const MIN_QUIZ_DEPTH_MOVES = 3;


export const MAX_QUIZ_DEPTH_MOVES = 20;


export const QUIZ_DEPTH_CHOICES: readonly (number | null)[] = [
  null,
  ...Array.from(
    { length: MAX_QUIZ_DEPTH_MOVES - MIN_QUIZ_DEPTH_MOVES + 1 },
    (_, index) => MIN_QUIZ_DEPTH_MOVES + index,
  ),
];


export function normalizeQuizDepthMoves(value: number | null | undefined): number | null {
  if (value === null || value === undefined) return null;
  if (!Number.isFinite(value)) return null;
  return Math.min(MAX_QUIZ_DEPTH_MOVES, Math.max(MIN_QUIZ_DEPTH_MOVES, Math.round(value)));
}


export function normalizeQuizTiming(value: string | null | undefined): CourseQuizTiming {
  return COURSE_QUIZ_TIMINGS.includes(value as CourseQuizTiming)
    ? (value as CourseQuizTiming)
    : DEFAULT_QUIZ_TIMING;
}


export const REQUIRED_ATTEMPTS_RANGE = [1, 2, 3] as const;


export const MIN_REQUIRED_ATTEMPTS = REQUIRED_ATTEMPTS_RANGE[0];


export const MAX_REQUIRED_ATTEMPTS = REQUIRED_ATTEMPTS_RANGE[REQUIRED_ATTEMPTS_RANGE.length - 1];


export interface CourseVariationAttemptRequest {
  correct: boolean;
}


export interface CourseReviewItem {
  variation: CourseVariation;
  progress: VariationProgress;
}


export interface CourseReviewPage {
  items: CourseReviewItem[];
  page: number;
  pageSize: number;
  total: number;
}


export interface CoursePage extends CourseCard {
  chapters: CourseChapter[];
  
  chapterPage?: number;
  chapterPageSize?: number;
  chapterTotal?: number;
  progress: CourseProgress;
}


export interface Idea {
  id: string;
  date: string;
  title: string;
  body: string;
  authorName: string;
  fen: string;
  pgn: string;
  status: string;
  
  videoId?: string | null;
  
  video?: MediaRef | null;
}


export interface MasterGameSummary {
  id: string;
  title: string;
  theme: string;
  durationMinutes: number;
  status: string;
  
  videoId?: string | null;
  
  video?: MediaRef | null;
}


export interface MasterGame extends MasterGameSummary {
  style?: string | null;
  fen: string;
  pgn: string;
}


export function sortChapterLines(items: CourseVariation[]): CourseVariation[] {
  return [...items].sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
}


export interface CourseExplorerMove {
  
  uci: string;
  
  san: string;
  
  lines: number;
  
  percent: number;
}


export interface CourseExplorerResponse {
  courseId: string;
  fen: string;
  
  lineCount: number;
  moves: CourseExplorerMove[];
}

export const catalogApi = {
  
  async listCourses(page = 1, pageSize = 20, filters: CourseFilters = {}): Promise<CourseCardPage> {
    const params = new URLSearchParams({ page: String(page), pageSize: String(pageSize) });
    for (const [name, value] of courseFilterParams(filters)) params.set(name, value);
    return request<CourseCardPage>(`/catalog/courses?${params.toString()}`);
  },

  
  async getCourse(id: string): Promise<CoursePage> {
    return request<CoursePage>(`/catalog/courses/${id}`);
  },

  
  async getCourseProgress(id: string): Promise<CourseProgress> {
    return request<CourseProgress>(`/catalog/courses/${id}/progress`);
  },

  
  async resetCourseProgress(id: string): Promise<void> {
    return request<void>(`/catalog/courses/${id}/progress`, { method: 'DELETE' });
  },
  
  async exploreCourse(id: string, fen: string): Promise<CourseExplorerResponse> {
    const params = new URLSearchParams({ fen });
    return request<CourseExplorerResponse>(`/catalog/courses/${id}/explorer?${params.toString()}`);
  },
  
  async getCourseReview(id: string, page = 1, pageSize = 20): Promise<CourseReviewPage> {
    const params = new URLSearchParams({ page: String(page), pageSize: String(pageSize) });
    return request<CourseReviewPage>(`/catalog/courses/${id}/review?${params.toString()}`);
  },

  
  async getCourseSettings(id: string): Promise<UserCourseSettings> {
    return request<UserCourseSettings>(`/catalog/courses/${id}/settings`);
  },

  
  async saveCourseSettings(id: string, settings: UserCourseSettings): Promise<UserCourseSettings> {
    return request<UserCourseSettings>(`/catalog/courses/${id}/settings`, {
      method: 'PUT',
      body: settings,
    });
  },

  
  async postVariationAttempt(
    id: string,
    variationId: string,
    attempt: CourseVariationAttemptRequest,
  ): Promise<VariationProgress> {
    return request<VariationProgress>(`/catalog/courses/${id}/variations/${variationId}/attempts`, {
      method: 'POST',
      body: attempt,
    });
  },

  
  async getCourseChapter(
    id: string,
    chapterId: string,
    page = 1,
    pageSize = 20,
  ): Promise<CourseChapterPage> {
    const params = new URLSearchParams({ page: String(page), pageSize: String(pageSize) });
    const data = await request<CourseChapterPage>(
      `/catalog/courses/${id}/chapters/${chapterId}?${params.toString()}`,
    );
    return { ...data, items: sortChapterLines(data.items) };
  },

  
  async ideaOfToday(date: string): Promise<Idea> {
    return request<Idea>(`/catalog/ideas/today?date=${date}`);
  },

  
  async listIdeas(): Promise<Idea[]> {
    return request<Idea[]>('/catalog/ideas');
  },

  
  async listMasterGames(): Promise<MasterGameSummary[]> {
    return request<MasterGameSummary[]>('/catalog/master-games');
  },

  
  async getMasterGame(id: string): Promise<MasterGame> {
    
    
    return request<MasterGame>(`/catalog/master-games/${encodeURIComponent(id)}`);
  },
};
