


export const VIDEO_URL_MAX_CHARS = 2048;


export interface VideoFields {
  videoId?: string | null;
  videoUrl?: string | null;
}


export function videoUrlOf(owner: VideoFields): string | null {
  const raw = (owner.videoUrl ?? owner.videoId ?? '').trim();
  return raw === '' ? null : playableUrl(raw);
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
