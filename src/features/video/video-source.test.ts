import { DEFAULT_POSITION } from 'chess.js';
import { describe, expect, it } from 'vitest';
import { VIDEO_URL_MAX_CHARS, videoUrlOf } from './video-source';



describe('Видео: какая ссылка попадает в плеер', () => {
  it('берёт ссылку из поля контракта и предпочитает новое имя поля', () => {
    
    expect(videoUrlOf({ videoId: 'https://cdn.example/line.mp4' })).toBe(
      'https://cdn.example/line.mp4',
    );
    
    expect(
      videoUrlOf({
        videoId: 'https://cdn.example/old.mp4',
        videoUrl: 'https://cdn.example/new.mp4',
      }),
    ).toBe('https://cdn.example/new.mp4');
  });

  it('принимает свой домен и http, не трогая строку', () => {
    
    expect(videoUrlOf({ videoId: '/media/line.mp4' })).toBe('/media/line.mp4');
    expect(videoUrlOf({ videoId: 'http://cdn.example/line.mp4' })).toBe(
      'http://cdn.example/line.mp4',
    );
    
    expect(videoUrlOf({ videoId: '  https://cdn.example/line.mp4  ' })).toBe(
      'https://cdn.example/line.mp4',
    );
  });

  it('пустое значение и отсутствие видео — это отсутствие плеера', () => {
    
    expect(videoUrlOf({ videoId: '' })).toBeNull();
    expect(videoUrlOf({ videoId: '   ' })).toBeNull();
    expect(videoUrlOf({ videoId: null })).toBeNull();
    expect(videoUrlOf({})).toBeNull();
    expect(videoUrlOf({ videoId: null, videoUrl: null })).toBeNull();
  });

  it('идентификатор вместо ссылки плеер не открывает', () => {
    
    expect(videoUrlOf({ videoId: '11111111-1111-4111-8111-111111111111' })).toBeNull();
    expect(videoUrlOf({ videoId: 'videos/fork.mp4' })).toBeNull();
    expect(videoUrlOf({ videoId: '  11111111-1111-4111-8111-111111111111  ' })).toBeNull();
  });

  it('чужие схемы и чужой origin отбрасываются', () => {
    
    expect(videoUrlOf({ videoId: 'javascript:alert(1)' })).toBeNull();
    expect(videoUrlOf({ videoId: 'data:video/mp4;base64,AAAA' })).toBeNull();
    expect(videoUrlOf({ videoId: 'ftp://cdn.example/line.mp4' })).toBeNull();
    
    expect(videoUrlOf({ videoId: '//evil.example/line.mp4' })).toBeNull();
    expect(videoUrlOf({ videoId: 'blob:https://evil.example/9b1' })).toBeNull();
  });

  it('слишком длинную строку не разбираем', () => {
    
    const long = `https://cdn.example/${'a'.repeat(VIDEO_URL_MAX_CHARS)}`;

    
    expect(long.length).toBeGreaterThan(VIDEO_URL_MAX_CHARS);
    expect(videoUrlOf({ videoId: long })).toBeNull();
  });

  it('не трогает позицию доски и прочие поля объекта', () => {
    
    const position = { id: 'p1', fen: DEFAULT_POSITION, videoId: 'https://cdn.example/p1.mp4' };

    
    expect(videoUrlOf(position)).toBe('https://cdn.example/p1.mp4');
    expect(videoUrlOf({ ...position, videoId: null })).toBeNull();
  });
});
