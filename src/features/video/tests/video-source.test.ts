import { describe, expect, it } from 'vitest';
import type { MediaRef } from '@/api/media';
import { CLOUD_VIDEO_PROVIDER, isDirectMediaUrl, videoSourceOf } from '../utils/video-source';



function media(overrides: Partial<MediaRef>): MediaRef {
  return { id: 'media-1', kind: 'video', url: '/demo/clip.mp4', ...overrides };
}

describe('видео: форма ссылки', () => {
  it('видео-расширение у пути — файл, даже если это облачный хостинг', () => {
    expect(isDirectMediaUrl('https://cdn.example.com/a/b.mp4')).toBe(true);
    expect(isDirectMediaUrl('https://cdn.example.com/a/b.webm?token=1')).toBe(true);
    expect(isDirectMediaUrl('https://cdn.example.com/a/b.m3u8')).toBe(false);
    expect(isDirectMediaUrl('https://runtime.video.cloud.yandex.net/player/video/1')).toBe(false);
  });
});

describe('видео: какой кадр', () => {
  it('файл у облачного провайдера играется нативным видео', () => {
    const source = videoSourceOf({
      video: media({ provider: CLOUD_VIDEO_PROVIDER, url: 'https://cdn.example.com/clip.mp4?t=1' }),
    });
    expect(source?.frame).toBe('video');
  });

  it('страница плеера хостинга — рамка', () => {
    const source = videoSourceOf({
      video: media({
        provider: CLOUD_VIDEO_PROVIDER,
        url: 'https://runtime.video.cloud.yandex.net/player/video/abc',
      }),
    });
    expect(source?.frame).toBe('iframe');
  });

  it('незнакомый провайдер — всегда файл: вставлять чужой адрес в рамку вслепую нельзя', () => {
    const source = videoSourceOf({
      video: media({ provider: 'unknown', url: 'https://example.com/watch/1' }),
    });
    expect(source?.frame).toBe('video');
  });

  it('объект важнее старой строки, а негодный адрес объекта строку не закрывает', () => {
    expect(
      videoSourceOf({ video: media({ provider: 's3' }), videoId: '/demo/other.mp4' })?.url,
    ).toBe('/api/v1/media/media-1/file');
    
    expect(
      videoSourceOf({
        video: media({ id: '', url: 'javascript:alert(1)' }),
        videoId: '/demo/other.mp4',
      })?.url,
    ).toBe('/demo/other.mp4');
  });

  it('файл играем потоком со своего origin, а хранилище — запасной адрес', () => {
    
    const source = videoSourceOf({
      video: media({ provider: 's3', url: 'https://s3.example/videos/clip.mp4?sig=1' }),
    });

    
    
    expect(source).toMatchObject({
      frame: 'video',
      url: '/api/v1/media/media-1/file',
      fallbackUrl: 'https://s3.example/videos/clip.mp4?sig=1',
      expiresAtEpochSeconds: null,
    });
  });

  it('старая строка — файл без идентификатора', () => {
    const source = videoSourceOf({ videoUrl: '/demo/clip.mp4' });
    expect(source).toMatchObject({ id: null, frame: 'video' });
  });

  it('пусто и мусор — источника нет', () => {
    expect(videoSourceOf({})).toBeNull();
    
    expect(videoSourceOf({ video: media({ id: '', url: '//evil.example.com/a.mp4' }) })).toBeNull();
  });

  it('негодный адрес объекта с id играем потоком со своего origin — это безопасно', () => {
    
    
    const source = videoSourceOf({ video: media({ url: '//evil.example.com/a.mp4' }) });

    
    expect(source).toMatchObject({ frame: 'video', url: '/api/v1/media/media-1/file' });
  });
});
