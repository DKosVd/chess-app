import { describe, expect, it } from 'vitest';
import { MEDIA_URL_MAX_CHARS, playableMediaUrl } from './media-url';



describe('Адрес медиа: что можно подставить в src', () => {
  it('пропускает http, https и свой корневой путь', () => {
    
    expect(playableMediaUrl('https://cdn.example/line.mp4')).toBe('https://cdn.example/line.mp4');
    expect(playableMediaUrl('http://cdn.example/line.mp4')).toBe('http://cdn.example/line.mp4');
    expect(playableMediaUrl('/media/cover.jpg')).toBe('/media/cover.jpg');
  });

  it('чужой хост отдаётся собой же: путь и query не трогаем', () => {
    
    const signed =
      'https://cdn.example/chess-app-media/5ac1.jpg?X-Amz-Signature=abc&X-Amz-Expires=3600';

    
    expect(playableMediaUrl(signed)).toBe(signed);
  });

  it('протокол-относительный адрес — чужой origin, а не свой путь', () => {
    
    expect(playableMediaUrl('//evil.example/line.mp4')).toBeNull();
  });

  it('чужие схемы не пропускает', () => {
    
    expect(playableMediaUrl('javascript:alert(1)')).toBeNull();
    expect(playableMediaUrl('data:video/mp4;base64,AAAA')).toBeNull();
    expect(playableMediaUrl('blob:https://evil.example/9b1')).toBeNull();
    expect(playableMediaUrl('ftp://cdn.example/line.mp4')).toBeNull();
  });

  it('не-адрес не пропускает', () => {
    
    expect(playableMediaUrl('11111111-1111-4111-8111-111111111111')).toBeNull();
    expect(playableMediaUrl('videos/fork.mp4')).toBeNull();
    expect(playableMediaUrl('')).toBeNull();
  });

  it('слишком длинную строку не разбирает', () => {
    
    const long = `https://cdn.example/${'a'.repeat(MEDIA_URL_MAX_CHARS)}`;

    
    expect(long.length).toBeGreaterThan(MEDIA_URL_MAX_CHARS);
    expect(playableMediaUrl(long)).toBeNull();
  });
});
