import { request } from '@/lib/api';
import { getAccessToken } from '@/features/auth/auth-store';




export interface CourseMove {
  san: string;
  uci: string;
  comment?: string | null;
  
  key?: boolean;
}


export interface CourseVariation {
  id: string;
  title: string;
  fen: string;
  sideToMove: string;
  pgn?: string | null;
  moves: CourseMove[];
  text?: string | null;
  videoId?: string | null;
  positionIds: string[];
}


export interface CourseChapter {
  id: string;
  title: string;
  description?: string | null;
  variations: CourseVariation[];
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
  tags: string[];
  estimatedMinutes: number;
  premium: boolean;
  priceCents: number | null;
  chapterCount: number;
  variationCount: number;
  progressPercent: number;
  status: string;
}


export interface VariationProgress {
  variationId: string;
  status: string;
  trainedCount: number;
  lastTrainedAt: string | null;
}


export interface CourseProgress {
  courseId: string;
  learned: number;
  total: number;
  due: number;
  percent: number;
  variations: VariationProgress[];
}


export interface CoursePage extends CourseCard {
  chapters: CourseChapter[];
  progress: CourseProgress;
}

export const catalogApi = {
  
  async listCourses(): Promise<CourseCard[]> {
    return request<CourseCard[]>('/catalog/courses', { token: getAccessToken() });
  },

  
  async getCourse(id: string): Promise<CoursePage> {
    return request<CoursePage>(`/catalog/courses/${id}`, { token: getAccessToken() });
  },
};
