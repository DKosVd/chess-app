import { API_BASE, request } from '@/lib/api';


export interface MediaRef {
  
  id: string;
  
  kind: string;
  title?: string | null;
  
  url?: string | null;
  
  expiresAtEpochSeconds?: number | null;
  
  provider?: string | null;
}

export const mediaApi = {
  
  async get(id: string): Promise<MediaRef> {
    return request<MediaRef>(`/media/${encodeURIComponent(id)}`);
  },
};


export function mediaFileUrl(id: string): string {
  return `${API_BASE}/media/${encodeURIComponent(id)}/file`;
}
