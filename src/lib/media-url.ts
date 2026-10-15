


export const MEDIA_URL_MAX_CHARS = 2048;


export const MEDIA_PROXY_PREFIX = '/media-proxy';


export function playableMediaUrl(value: string): string | null {
  if (value.length > MEDIA_URL_MAX_CHARS) return null;
  
  
  
  if (value.startsWith('/') && !value.startsWith('//')) return value;
  try {
    const url = new URL(value);
    return url.protocol === 'http:' || url.protocol === 'https:' ? value : null;
  } catch {
    
    return null;
  }
}


export function mediaSrcOf(
  value: string,
  
  ownOrigin: string | undefined = globalThis.location?.origin,
): string | null {
  const url = playableMediaUrl(value);
  if (!url) return null;
  
  if (url.startsWith('/')) return url;
  const parsed = new URL(url);
  const path = `${parsed.pathname}${parsed.search}`;
  return ownOrigin && parsed.origin === ownOrigin ? path : `${MEDIA_PROXY_PREFIX}${path}`;
}
