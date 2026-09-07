import { request } from '@/lib/api';
import { getAccessToken } from '@/features/auth/auth-store';
import type { SolutionTree } from '@/api/session';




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


export interface Idea {
  id: string;
  date: string;
  title: string;
  body: string;
  authorName: string;
  fen: string;
  solution: SolutionTree;
  status: string;
}


export interface MasterGameSummary {
  id: string;
  title: string;
  theme: string;
  durationMinutes: number;
  status: string;
}


export interface MasterGame extends MasterGameSummary {
  style?: string | null;
  fen: string;
  solution: SolutionTree;
  pgn?: string | null;
}

export const catalogApi = {
  
  async listCourses(): Promise<CourseCard[]> {
    return request<CourseCard[]>('/catalog/courses', { token: getAccessToken() });
  },

  
  async getCourse(id: string): Promise<CoursePage> {
    return request<CoursePage>(`/catalog/courses/${id}`, { token: getAccessToken() });
  },

  
  async ideaOfToday(date: string): Promise<Idea> {
    return request<Idea>(`/catalog/ideas/today?date=${date}`, { token: getAccessToken() });
  },

  
  async listIdeas(): Promise<Idea[]> {
    return request<Idea[]>('/catalog/ideas', { token: getAccessToken() });
  },

  
  async listMasterGames(): Promise<MasterGameSummary[]> {
    return request<MasterGameSummary[]>('/catalog/master-games', {
      token: getAccessToken(),
    });
  },

  
  async getMasterGame(id: string): Promise<MasterGame> {
    return request<MasterGame>(`/catalog/master-games/${id}`, {
      token: getAccessToken(),
    });
  },
};
