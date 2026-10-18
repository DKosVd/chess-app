import { request } from '@/lib/api';




export interface OpeningVariant {
  eco: string;
  name: string;
}


export interface OpeningFamily {
  
  name: string;
  
  code: string;
  
  variants: number;
  
  items: OpeningVariant[];
}

export const openingsApi = {
  
  async list(): Promise<OpeningFamily[]> {
    return request<OpeningFamily[]>('/openings');
  },
};
