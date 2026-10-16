import type { MediaRef } from '@/api/media';
import { mediaSrcOf, playableMediaUrl } from '@/lib/media-url';




export const CLOUD_VIDEO_PROVIDER = 'kinescope';


const CLOUD_VIDEO_HOST = 'kinescope.io';


const HLS_EXTENSION = '.m3u8';


const HLS_MASTER = 'master.m3u8';


const CLOUD_VIDEO_ID = /^[A-Za-z0-9_-]{1,64}$/;


export type VideoFrame = 'video' | 'external';


export interface VideoSource {
  
  id: string | null;
  
  url: string;
  frame: VideoFrame;
  
  hls: boolean;
  
  external: string | null;
  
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

  return stringSource(legacy);
}


function stringSource(value: string): VideoSource | null {
  
  const stream = streamSourceOf(value);
  if (stream) {
    return {
      id: null,
      url: stream.url,
      frame: 'video',
      hls: true,
      external: stream.external,
      expiresAtEpochSeconds: null,
    };
  }

  const url = mediaSrcOf(value);
  return url
    ? {
        id: null,
        url,
        frame: 'video',
        hls: false,
        external: null,
        expiresAtEpochSeconds: null,
      }
    : null;
}


function mediaSource(media: MediaRef): VideoSource | null {
  const raw = (media.url ?? '').trim();

  
  
  const id = media.id ? media.id : null;
  const expiresAtEpochSeconds = expiresAtOf(media.expiresAtEpochSeconds);

  const stream = streamSourceOf(raw);
  if (stream) {
    return {
      id,
      url: stream.url,
      frame: 'video',
      hls: true,
      external: stream.external,
      expiresAtEpochSeconds,
    };
  }

  
  
  
  
  
  const page = media.provider === CLOUD_VIDEO_PROVIDER ? playableMediaUrl(raw) : null;
  if (page) {
    return {
      id,
      url: page,
      frame: 'external',
      hls: false,
      external: page,
      expiresAtEpochSeconds,
    };
  }

  const url = mediaSrcOf(raw);
  if (!url) return null;

  return {
    id,
    url,
    frame: 'video',
    hls: false,
    external: null,
    expiresAtEpochSeconds,
  };
}


function streamSourceOf(value: string): { url: string; external: string | null } | null {
  const validated = playableMediaUrl(value);
  if (!validated) return null;

  const playlist = playlistUrlOf(validated);
  if (playlist) return { url: playlist, external: null };

  const stream = cloudStreamUrlOf(validated);
  return stream ? { url: stream, external: validated } : null;
}


export function playlistUrlOf(value: string): string | null {
  try {
    return new URL(value).pathname.endsWith(HLS_EXTENSION) ? value : null;
  } catch {
    
    return null;
  }
}


export function cloudStreamUrlOf(value: string): string | null {
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    return null;
  }
  if (!isCloudHost(url.hostname)) return null;

  const id = cloudVideoIdOf(url.pathname);
  return id ? `${url.origin}/${id}/${HLS_MASTER}` : null;
}


function isCloudHost(hostname: string): boolean {
  return hostname === CLOUD_VIDEO_HOST || hostname.endsWith(`.${CLOUD_VIDEO_HOST}`);
}


function cloudVideoIdOf(pathname: string): string | null {
  const parts = pathname.split('/').filter(Boolean);
  const candidate = parts[0] === 'embed' ? parts[1] : parts[0];
  return candidate && CLOUD_VIDEO_ID.test(candidate) ? candidate : null;
}


function expiresAtOf(value: number | null | undefined): number | null {
  return typeof value === 'number' && Number.isFinite(value) && value > 0 ? value : null;
}
