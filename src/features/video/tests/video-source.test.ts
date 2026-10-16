import { DEFAULT_POSITION } from 'chess.js';
import { describe, expect, it } from 'vitest';
import type { MediaRef } from '@/api/media';
import { MEDIA_URL_MAX_CHARS, playableMediaUrl } from '@/lib/media-url';


const CDN_VIDEO = 'https://cdn.example/line.mp4';
import { videoSourceOf } from '@/features/video/utils/video-source';




function media(fields: Partial<MediaRef> = {}): MediaRef {
  return {
    id: '11111111-1111-4111-8111-111111111111',
    kind: 'video',
    title: 'Демо',
    url: CDN_VIDEO,
    expiresAtEpochSeconds: 1_800_000_000,
    provider: 's3',
    ...fields,
  };
}

describe('Видео: какая ссылка попадает в плеер', () => {
  it('объект контракта важнее старой строки: адрес, хостинг и срок — из него', () => {
    
    expect(videoSourceOf({ video: media(), videoId: 'https://cdn.example/old.mp4' })).toEqual({
      
      id: '11111111-1111-4111-8111-111111111111',
      
      url: playableMediaUrl(CDN_VIDEO),
      frame: 'video',
      expiresAtEpochSeconds: 1_800_000_000,
    });
  });

  it('хостинг (`yandex_cloud_video`) играем его страницей в iframe', () => {
    
    const page = 'https://runtime.video.yandex.example/player/video/abc123';

    
    const source = videoSourceOf({ video: media({ provider: 'yandex_cloud_video', url: page }) });

    
    expect(source).toEqual({
      id: '11111111-1111-4111-8111-111111111111',
      url: page,
      frame: 'iframe',
      expiresAtEpochSeconds: 1_800_000_000,
    });
  });

  it('незнакомый хостинг играем файлом, а не его страницей', () => {
    
    expect(videoSourceOf({ video: media({ provider: 'unknown-cloud' }) })?.frame).toBe('video');
    expect(videoSourceOf({ video: media({ provider: null }) })?.frame).toBe('video');
  });

  it('у хостинга адрес тоже проверяем: чужая схема — не кадр', () => {
    
    for (const url of ['javascript:alert(1)', 'data:text/html,<b>1</b>', 'player/video/1']) {
      expect(
        videoSourceOf({ video: media({ provider: 'yandex_cloud_video', url }) }),
        url,
      ).toBeNull();
    }
    
    expect(
      videoSourceOf({ video: media({ provider: 'yandex_cloud_video', url: '/media/1' }) }),
    ).toEqual({
      id: '11111111-1111-4111-8111-111111111111',
      url: '/media/1',
      frame: 'iframe',
      expiresAtEpochSeconds: 1_800_000_000,
    });
  });

  it('идентификатор медиа едет в источник, пустой — как его нет', () => {
    
    expect(videoSourceOf({ video: media() })?.id).toBe('11111111-1111-4111-8111-111111111111');
    
    expect(videoSourceOf({ video: media({ id: '' }) })?.id).toBeNull();
  });

  it('срок ссылки: мусор и ноль срока не задают', () => {
    
    const noExpiry = { expiresAtEpochSeconds: null } as const;

    
    expect(videoSourceOf({ video: media(noExpiry) })?.expiresAtEpochSeconds).toBeNull();
    expect(
      videoSourceOf({ video: media({ expiresAtEpochSeconds: 0 }) })?.expiresAtEpochSeconds,
    ).toBeNull();
    expect(
      videoSourceOf({ video: media({ expiresAtEpochSeconds: Number.NaN }) })?.expiresAtEpochSeconds,
    ).toBeNull();
  });

  it('адрес из объекта проверяем теми же правилами', () => {
    
    expect(videoSourceOf({ video: media({ url: '/media/line.mp4' }) })?.url).toBe(
      '/media/line.mp4',
    );
    expect(videoSourceOf({ video: media({ url: '  https://cdn.example/line.mp4  ' }) })?.url).toBe(
      playableMediaUrl(CDN_VIDEO),
    );
    expect(videoSourceOf({ video: media({ url: 'javascript:alert(1)' }) })).toBeNull();
    
    expect(videoSourceOf({ video: media({ url: null }) })).toBeNull();
    expect(videoSourceOf({ video: { ...media(), url: undefined } })).toBeNull();
    
    expect(videoSourceOf({ video: media({ url: null }), videoId: CDN_VIDEO })?.url).toBe(
      playableMediaUrl(CDN_VIDEO),
    );
    expect(videoSourceOf({ video: media({ url: null }), videoId: 'not a link' })).toBeNull();
  });

  it('старая форма — строка: читаем её, пока сервер присылает адрес в `videoId`', () => {
    
    expect(videoSourceOf({ videoId: 'https://cdn.example/line.mp4' })).toEqual({
      
      id: null,
      
      url: playableMediaUrl(CDN_VIDEO),
      frame: 'video',
      expiresAtEpochSeconds: null,
    });
    expect(
      videoSourceOf({
        videoId: 'https://cdn.example/old.mp4',
        videoUrl: 'https://cdn.example/new.mp4',
      })?.url,
    ).toBe(playableMediaUrl('https://cdn.example/new.mp4'));
    
    expect(videoSourceOf({ videoId: '/media/line.mp4' })?.url).toBe('/media/line.mp4');
    expect(videoSourceOf({ videoId: 'http://cdn.example/line.mp4' })?.url).toBe(
      playableMediaUrl('http://cdn.example/line.mp4'),
    );
    expect(videoSourceOf({ videoId: '  https://cdn.example/line.mp4  ' })?.url).toBe(
      playableMediaUrl(CDN_VIDEO),
    );
  });

  it('пустое значение и отсутствие видео — это отсутствие плеера', () => {
    
    expect(videoSourceOf({ videoId: '' })).toBeNull();
    expect(videoSourceOf({ videoId: '   ' })).toBeNull();
    expect(videoSourceOf({ videoId: null })).toBeNull();
    expect(videoSourceOf({})).toBeNull();
    expect(videoSourceOf({ video: null, videoUrl: null })).toBeNull();
    expect(videoSourceOf({ videoId: null, videoUrl: null })).toBeNull();
  });

  it('идентификатор вместо ссылки плеер не открывает', () => {
    
    expect(videoSourceOf({ videoId: '11111111-1111-4111-8111-111111111111' })).toBeNull();
    expect(videoSourceOf({ videoId: 'videos/fork.mp4' })).toBeNull();
    expect(videoSourceOf({ videoId: '  11111111-1111-4111-8111-111111111111  ' })).toBeNull();
  });

  it('чужие схемы и чужой origin отбрасываются', () => {
    
    expect(videoSourceOf({ videoId: 'javascript:alert(1)' })).toBeNull();
    expect(videoSourceOf({ videoId: 'data:video/mp4;base64,AAAA' })).toBeNull();
    expect(videoSourceOf({ videoId: 'ftp://cdn.example/line.mp4' })).toBeNull();
    
    expect(videoSourceOf({ videoId: '//evil.example/line.mp4' })).toBeNull();
    expect(videoSourceOf({ videoId: 'blob:https://evil.example/9b1' })).toBeNull();
  });

  it('слишком длинную строку не разбираем', () => {
    
    const long = `https://cdn.example/${'a'.repeat(MEDIA_URL_MAX_CHARS)}`;

    
    expect(long.length).toBeGreaterThan(MEDIA_URL_MAX_CHARS);
    expect(videoSourceOf({ videoId: long })).toBeNull();
    expect(videoSourceOf({ video: media({ url: long }) })).toBeNull();
  });

  it('не трогает позицию доски и прочие поля объекта', () => {
    
    const position = {
      id: 'p1',
      fen: DEFAULT_POSITION,
      videoId: playableMediaUrl('https://cdn.example/p1.mp4'),
    };

    
    expect(videoSourceOf(position)?.url).toBe(playableMediaUrl('https://cdn.example/p1.mp4'));
    expect(videoSourceOf({ ...position, videoId: null })).toBeNull();
  });
});
