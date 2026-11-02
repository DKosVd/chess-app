import type { MediaRef } from '@/api/media';
import { playableMediaUrl } from '@/lib/media-url';




export const CLOUD_VIDEO_PROVIDER = 'yandex_cloud_video';


export const HOSTED_PLAYER_HOST = 'runtime.video.cloud.yandex.net';


export const HOSTED_PLAYER_PATH = '/video';


export function hostedPlayerPath(url: string): string | null {
  const prefix = `https://${HOSTED_PLAYER_HOST}`;
  if (!url.startsWith(prefix)) return null;

  
  
  const rest = url.slice(prefix.length);
  if (!rest.startsWith('/')) return null;

  const path = rest.split(/[?#]/, 1)[0] ?? '';
  if (path.split('/').includes('..')) return null;

  return `${HOSTED_PLAYER_PATH}${rest}`;
}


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

  if (!page) return null;
  
  
  
  const url = frame === 'iframe' ? (hostedPlayerPath(page) ?? page) : page;

  return {
    
    
    id,
    url,
    frame,
    expiresAtEpochSeconds: expiresAtOf(media.expiresAtEpochSeconds),
  };
}


function expiresAtOf(value: number | null | undefined): number | null {
  return typeof value === 'number' && Number.isFinite(value) && value > 0 ? value : null;
}
