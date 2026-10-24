import { request } from '@/lib/api';




export interface GameAnalysisSummary {
  id: string;
  
  plies: number;
  createdAt: string;
}


export interface GameAnalysis extends GameAnalysisSummary {
  
  pgn: string;
  
  analysis: string;
}


export interface GameAnalysisInput {
  pgn: string;
  analysis: string;
}

export const analysisGamesApi = {
  
  async list(pgn?: string | null): Promise<GameAnalysisSummary[]> {
    
    const query = pgn ? `?${new URLSearchParams({ pgn }).toString()}` : '';
    return request<GameAnalysisSummary[]>(`/analysis/games${query}`);
  },

  
  async get(id: string): Promise<GameAnalysis> {
    return request<GameAnalysis>(`/analysis/games/${id}`);
  },

  
  async save(input: GameAnalysisInput): Promise<GameAnalysis> {
    return request<GameAnalysis>('/analysis/games', { method: 'POST', body: input });
  },
};
