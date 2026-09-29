import type { MediaRef } from '@/api/media';




export const VIDEO_URL_MAX_CHARS = 2048;


export const CLOUD_VIDEO_PROVIDER = 'yandex_cloud_video';


export type VideoFrame = 'video' | 'iframe';


export interface VideoSource {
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
  
  if (owner.video) return mediaSource(owner.video);

  const legacy = (owner.videoUrl ?? owner.videoId ?? '').trim();
  if (legacy === '') return null;

  const url = playableUrl(legacy);
  return url ? { url, frame: 'video', expiresAtEpochSeconds: null } : null;
}


function mediaSource(media: MediaRef): VideoSource | null {
  const url = playableUrl((media.url ?? '').trim());
  if (!url) return null;

  return {
    url,
    frame: media.provider === CLOUD_VIDEO_PROVIDER ? 'iframe' : 'video',
    expiresAtEpochSeconds: expiresAtOf(media.expiresAtEpochSeconds),
  };
}


function expiresAtOf(value: number | null | undefined): number | null {
  return typeof value === 'number' && Number.isFinite(value) && value > 0 ? value : null;
}


function playableUrl(value: string): string | null {
  if (value.length > VIDEO_URL_MAX_CHARS) return null;
  
  
  
  if (value.startsWith('/') && !value.startsWith('//')) return value;
  try {
    const url = new URL(value);
    return url.protocol === 'http:' || url.protocol === 'https:' ? value : null;
  } catch {
    
    return null;
  }
}
