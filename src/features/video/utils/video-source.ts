import type { MediaRef } from '@/api/media';
import { mediaSrcOf, playableMediaUrl } from '@/lib/media-url';




export const CLOUD_VIDEO_PROVIDER = 'yandex_cloud_video';


export type VideoFrame = 'video' | 'iframe';


export interface VideoSource {
  
  id: string | null;
  url: string;
  frame: VideoFrame;
  
  expiresAtEpochSeconds: number | null;
}


export interface VideoFields {
  video?: MediaRef | null;
  videoUrl?: string | null;
  videoId?: string | null;
}


export function videoSourceOf(owner: VideoFields): VideoSource | null {
  
  
  const fromObject = owner.video ? mediaSource(owner.video) : null;
  if (fromObject) return fromObject;

  const legacy = (owner.videoUrl ?? owner.videoId ?? '').trim();
  if (legacy === '') return null;

  
  
  const url = mediaSrcOf(legacy);
  return url ? { id: null, url, frame: 'video', expiresAtEpochSeconds: null } : null;
}


function mediaSource(media: MediaRef): VideoSource | null {
  const frame: VideoFrame = media.provider === CLOUD_VIDEO_PROVIDER ? 'iframe' : 'video';
  
  const raw = (media.url ?? '').trim();
  const url = frame === 'video' ? mediaSrcOf(raw) : playableMediaUrl(raw);
  if (!url) return null;

  return {
    
    
    id: media.id ? media.id : null,
    url,
    frame,
    expiresAtEpochSeconds: expiresAtOf(media.expiresAtEpochSeconds),
  };
}


function expiresAtOf(value: number | null | undefined): number | null {
  return typeof value === 'number' && Number.isFinite(value) && value > 0 ? value : null;
}
