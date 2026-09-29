


export const MEDIA_URL_MAX_CHARS = 2048;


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
