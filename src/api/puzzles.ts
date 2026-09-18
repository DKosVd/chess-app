import { request } from '@/lib/api';
import type { Position } from '@/api/session';




export type PuzzleAngle = 'mix' | 'endgame';


export interface PuzzleNextResponse {
  
  puzzleId: string;
  angle: PuzzleAngle;
  puzzleRating: number;
  puzzleRatingDeviation: number;
  
  position: Position;
}


export interface PuzzleCompleteResponse {
  
  applied: boolean;
  win: boolean;
  puzzleId: string;
  puzzleRating: number;
  ratingDelta: number | null;
}

export const puzzlesApi = {
  
  async next(angle: PuzzleAngle): Promise<PuzzleNextResponse> {
    return request<PuzzleNextResponse>(`/puzzles/next?angle=${angle}`);
  },

  
  async complete(puzzleId: string, win: boolean): Promise<PuzzleCompleteResponse> {
    return request<PuzzleCompleteResponse>(`/puzzles/${encodeURIComponent(puzzleId)}/complete`, {
      method: 'POST',
      body: { win },
    });
  },
};
