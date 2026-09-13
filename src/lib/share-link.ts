

import LZString from 'lz-string';




export const SHARE_COMPRESSED_MAX_CHARS = 4_000;


export const SHARE_TEXT_MAX_CHARS = 200_000;


export function compressLine(text: string): string {
  return text ? LZString.compressToEncodedURIComponent(text) : '';
}


export function decompressLine(value: string): string | null {
  if (!value || value.length > SHARE_COMPRESSED_MAX_CHARS) return null;
  
  const text: string | null = LZString.decompressFromEncodedURIComponent(value);
  if (!text || text.length > SHARE_TEXT_MAX_CHARS) return null;
  return text;
}


export function linkFits(text: string): boolean {
  return compressLine(text).length <= SHARE_COMPRESSED_MAX_CHARS;
}
