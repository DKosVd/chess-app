import { request } from '@/lib/api';




export type PuzzleAngle = 'mix' | 'endgame';


export interface PuzzleFilter {
  theme?: string;
  opening?: string;
}


export interface PuzzleNextResponse {
  
  puzzleId: string;
  
  angle: string;
  puzzleRating: number;
  puzzleRatingDeviation: number;
  
  fen: string;
  
  moves: string;
  
  pgn?: string | null;
  
  theme?: string | null;
  
  opening?: string | null;
  
  ratingKind?: string | null;
  
  ratingTag?: string | null;
}


export interface PuzzleCompleteResponse {
  
  applied: boolean;
  win: boolean;
  puzzleId: string;
  
  puzzleRating: number;
  ratingDelta?: number | null;
  ratingKind?: string | null;
  ratingTag?: string | null;
  
  tagRating?: number | null;
  tagRatingDelta?: number | null;
}


export interface PuzzleCatalogEntry {
  
  key: string;
  
  count: number;
  
  rating?: number | null;
  ratingDeviation?: number | null;
  games?: number | null;
}


export interface PuzzleCatalogResponse {
  themes: PuzzleCatalogEntry[];
  openings: PuzzleCatalogEntry[];
}

export const puzzlesApi = {
  
  async next(angle: PuzzleAngle, filter: PuzzleFilter = {}): Promise<PuzzleNextResponse> {
    const params = new URLSearchParams({ angle });
    if (filter.theme) params.set('theme', filter.theme);
    if (filter.opening) params.set('opening', filter.opening);
    return request<PuzzleNextResponse>(`/puzzles/next?${params.toString()}`);
  },

  
  async catalog(): Promise<PuzzleCatalogResponse> {
    return request<PuzzleCatalogResponse>('/puzzles/catalog');
  },

  
  async complete(puzzleId: string, win: boolean): Promise<PuzzleCompleteResponse> {
    return request<PuzzleCompleteResponse>(`/puzzles/${encodeURIComponent(puzzleId)}/complete`, {
      method: 'POST',
      body: { win },
    });
  },
};
