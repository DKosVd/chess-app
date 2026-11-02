import { describe, expect, it } from 'vitest';
import type { MediaRef } from '@/api/media';
import {
  CLOUD_VIDEO_PROVIDER,
  hostedPlayerPath,
  isDirectMediaUrl,
  videoSourceOf,
} from '../utils/video-source';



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

  it('страница плеера хостинга — рамка, и играется нашим путём `/video`', () => {
    const source = videoSourceOf({
      video: media({
        provider: CLOUD_VIDEO_PROVIDER,
        url: 'https://runtime.video.cloud.yandex.net/player/video/abc',
      }),
    });
    expect(source?.frame).toBe('iframe');
    
    expect(source?.url).toBe('/video/player/video/abc');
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
    ).toBe('/demo/clip.mp4');
    
    expect(
      videoSourceOf({
        video: media({ id: '', url: 'javascript:alert(1)' }),
        videoId: '/demo/other.mp4',
      })?.url,
    ).toBe('/demo/other.mp4');
  });

  it('файл играем прямой ссылкой хранилища — без ретрансляции через наш бэкенд', () => {
    
    const source = videoSourceOf({
      video: media({ provider: 's3', url: 'https://s3.example/videos/clip.mp4?sig=1' }),
    });

    
    expect(source).toMatchObject({
      frame: 'video',
      url: 'https://s3.example/videos/clip.mp4?sig=1',
    });
  });

  it('старая строка — файл без идентификатора', () => {
    const source = videoSourceOf({ videoUrl: '/demo/clip.mp4' });
    expect(source).toMatchObject({ id: null, frame: 'video' });
  });

  it('пусто и мусор — источника нет', () => {
    expect(videoSourceOf({})).toBeNull();
    expect(videoSourceOf({ video: media({ url: '//evil.example.com/a.mp4' }) })).toBeNull();
  });
});

describe('видео: путь прокси для страницы плеера', () => {
  it('свой хост → наш `/video`, путь и подпись переносятся байт в байт', () => {
    
    expect(hostedPlayerPath('https://runtime.video.cloud.yandex.net/player/video/abc')).toBe(
      '/video/player/video/abc',
    );
    expect(
      hostedPlayerPath(
        'https://runtime.video.cloud.yandex.net/player/video/abc?signature=a%2Bb%3D&expires=1',
      ),
    ).toBe('/video/player/video/abc?signature=a%2Bb%3D&expires=1');
  });

  it('чужой хост, другая схема и похожий домен не переписываются', () => {
    
    for (const url of [
      'https://example.com/player/video/abc',
      'http://runtime.video.cloud.yandex.net/player/video/abc',
      'https://runtime.video.cloud.yandex.net.evil.example/player/video/abc',
      'https://runtime.video.cloud.yandex.net:443/player/video/abc',
      '/demo/clip.mp4',
    ]) {
      expect(hostedPlayerPath(url)).toBeNull();
    }
  });

  it('`..` в пути не протаскиваем через прокси', () => {
    expect(hostedPlayerPath('https://runtime.video.cloud.yandex.net/player/../secret')).toBeNull();
    
    expect(hostedPlayerPath('https://runtime.video.cloud.yandex.net/player/a..b')).toBe(
      '/video/player/a..b',
    );
  });

  it('файл на том же хосте играем как есть — байты через свой сервер не гоняем', () => {
    const source = videoSourceOf({
      video: media({
        provider: CLOUD_VIDEO_PROVIDER,
        url: 'https://runtime.video.cloud.yandex.net/player/clip.mp4?t=1',
      }),
    });
    expect(source).toMatchObject({
      frame: 'video',
      url: 'https://runtime.video.cloud.yandex.net/player/clip.mp4?t=1',
    });
  });
});
