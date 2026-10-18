import { request } from '@/lib/api';
import type { MediaRef } from '@/api/media';




export type BotSide = 'WHITE' | 'BLACK' | 'ANY';


export interface Bot {
  id: string;
  name: string;
  description: string | null;
  elo: number;
  fen: string;
  side: BotSide;
  
  coverUrl?: string | null;
  
  cover?: MediaRef | null;
  
  timeControl?: string | null;
}

export const botsApi = {
  
  async list(): Promise<Bot[]> {
    return request<Bot[]>('/catalog/bots');
  },

  
  async get(id: string): Promise<Bot> {
    return request<Bot>(`/catalog/bots/${encodeURIComponent(id)}`);
  },
};
