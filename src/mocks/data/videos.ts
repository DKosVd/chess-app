import type { MediaRef } from '@/api/media';


export const DEMO_VIDEO_URL = '/demo/clip.mp4';


export function demoVideo(url: string = DEMO_VIDEO_URL): MediaRef {
  return {
    id: '11111111-1111-4111-8111-11111111110a',
    kind: 'video',
    title: 'Демо-видео',
    url,
    expiresAtEpochSeconds: Math.floor(Date.now() / 1000) + 3600,
    provider: 's3',
  };
}


export const DEMO_COVER_URL = '/demo/cover-canon.svg';


export const DEMO_COVER_ODD_URL = '/demo/cover-odd.svg';


export function demoCover(url: string = DEMO_COVER_URL): MediaRef {
  return {
    id: '11111111-1111-4111-8111-11111111110b',
    kind: 'image',
    title: 'Демо-обложка',
    url,
    expiresAtEpochSeconds: Math.floor(Date.now() / 1000) + 3600,
    provider: 's3',
  };
}
