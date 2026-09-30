import { request } from '@/lib/api';



export interface OpeningEntry {
  id: string;
  
  eco: string;
  
  name: string;
  
  pgn?: string | null;
  sortOrder?: number;
}

export const openingsApi = {
  
  async search(q: string): Promise<OpeningEntry[]> {
    const params = new URLSearchParams();
    if (q) params.set(OPENINGS_QUERY_PARAM, q);
    const query = params.toString();
    return request<OpeningEntry[]>(`/openings${query ? `?${query}` : ''}`);
  },
};


export const OPENINGS_QUERY_PARAM = 'q';


export const OPENINGS_LIMIT = 20;
