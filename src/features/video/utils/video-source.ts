import type { MediaRef } from '@/api/media';
import { mediaFileUrl } from '@/api/media';
import { playableMediaUrl } from '@/lib/media-url';




export const CLOUD_VIDEO_PROVIDER = 'yandex_cloud_video';


export type VideoFrame = 'video' | 'iframe';


export interface VideoSource {
  
  id: string | null;
  url: string;
  frame: VideoFrame;
  
  fallbackUrl?: string | null;
  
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

  
  
  const url = playableMediaUrl(legacy);
  return url ? { id: null, url, frame: 'video', expiresAtEpochSeconds: null } : null;
}


const DIRECT_MEDIA_RE = /\.(mp4|m4v|webm|ogv|ogg|mov)$/i;


export function isDirectMediaUrl(url: string): boolean {
  const path = url.split(/[?#]/, 1)[0] ?? '';
  return DIRECT_MEDIA_RE.test(path);
}


function mediaSource(media: MediaRef): VideoSource | null {
  const raw = (media.url ?? '').trim();
  
  const page = playableMediaUrl(raw);
  const id = media.id ? media.id : null;

  
  const frame: VideoFrame =
    media.provider === CLOUD_VIDEO_PROVIDER && !isDirectMediaUrl(raw) ? 'iframe' : 'video';

  if (frame === 'video' && id) {
    
    return {
      id,
      url: mediaFileUrl(id),
      frame,
      fallbackUrl: page,
      
      expiresAtEpochSeconds: null,
    };
  }

  if (!page) return null;
  return {
    
    
    id,
    url: page,
    frame,
    expiresAtEpochSeconds: expiresAtOf(media.expiresAtEpochSeconds),
  };
}


function expiresAtOf(value: number | null | undefined): number | null {
  return typeof value === 'number' && Number.isFinite(value) && value > 0 ? value : null;
}
