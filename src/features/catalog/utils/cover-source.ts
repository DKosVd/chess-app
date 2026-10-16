import type { MediaRef } from '@/api/media';
import { playableMediaUrl } from '@/lib/media-url';




export const MEDIA_API_PREFIX = '/api/v1/media/';


const MEDIA_ID_PATTERN = /^[A-Za-z0-9_-]{1,64}$/;


export type CoverSource = { kind: 'url'; url: string } | { kind: 'media'; mediaId: string };


export interface CoverFields {
  cover?: MediaRef | null;
  coverUrl?: string | null;
}


export function coverSourceOf(owner: CoverFields): CoverSource | null {
  
  
  const fromObject = playableMediaUrl((owner.cover?.url ?? '').trim());
  if (fromObject) return { kind: 'url', url: fromObject };

  const legacy = (owner.coverUrl ?? '').trim();
  if (legacy === '') return null;

  
  
  if (legacy.startsWith(MEDIA_API_PREFIX)) return mediaSourceOf(legacy);

  const legacyUrl = playableMediaUrl(legacy);
  return legacyUrl ? { kind: 'url', url: legacyUrl } : null;
}


function mediaSourceOf(value: string): CoverSource | null {
  const mediaId = value.slice(MEDIA_API_PREFIX.length);
  return MEDIA_ID_PATTERN.test(mediaId) ? { kind: 'media', mediaId } : null;
}
