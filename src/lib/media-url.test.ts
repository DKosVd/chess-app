import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { MEDIA_PROXY_PREFIX, MEDIA_URL_MAX_CHARS, mediaSrcOf, playableMediaUrl } from './media-url';



describe('Адрес медиа: что можно подставить в src', () => {
  it('пропускает http, https и свой корневой путь', () => {
    
    expect(playableMediaUrl('https://cdn.example/line.mp4')).toBe('https://cdn.example/line.mp4');
    expect(playableMediaUrl('http://cdn.example/line.mp4')).toBe('http://cdn.example/line.mp4');
    expect(playableMediaUrl('/media/cover.jpg')).toBe('/media/cover.jpg');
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

describe('Адрес медиа: чужой origin уходит через свой прокси', () => {
  it('чужой хост — путём прокси, query сохраняется', () => {
    
    const signed =
      'https://s3.example/chess-app-media/5ac1.jpg?X-Amz-Signature=abc&X-Amz-Expires=3600';

    
    const src = mediaSrcOf(signed, 'http://localhost:5173');

    
    expect(src).toBe(
      `${MEDIA_PROXY_PREFIX}/chess-app-media/5ac1.jpg?X-Amz-Signature=abc&X-Amz-Expires=3600`,
    );
  });

  it('свой origin отдаём путём, свой путь — как есть', () => {
    
    expect(mediaSrcOf('https://chess.example/media/line.mp4', 'https://chess.example')).toBe(
      '/media/line.mp4',
    );
    expect(mediaSrcOf('/media/line.mp4', 'https://chess.example')).toBe('/media/line.mp4');
  });

  it('мусор остаётся мусором: прокси не делает адрес допустимым', () => {
    
    
    expect(mediaSrcOf('javascript:alert(1)', 'http://localhost:5173')).toBeNull();
    expect(mediaSrcOf('//evil.example/line.mp4', 'http://localhost:5173')).toBeNull();
    expect(
      mediaSrcOf('https://cdn.example/line.mp4'.repeat(200), 'http://localhost:5173'),
    ).toBeNull();
  });
});


describe('Адрес медиа: конфиг прокси держит обязательные директивы', () => {
  const nginx = readFileSync(
    fileURLToPath(new URL('../../deploy/nginx.conf.example', import.meta.url)),
    'utf8',
  );

  it('SNI включён: без него хранилище отвечает 502 на каждый запрос', () => {
    
    expect(nginx).toContain('proxy_ssl_server_name on;');
  });

  it('Host = хост медиа: подпись S3 покрывает Host', () => {
    
    expect(nginx).toMatch(/proxy_set_header Host \$media_upstream;/);
  });

  it('хост медиа — переменной, поэтому есть resolver: иначе nginx отдаёт 502', () => {
    
    
    expect(nginx).toContain('set $media_upstream');
    expect(nginx).toMatch(/resolver [^;]+;/);
    expect(nginx).toContain('rewrite ^/media-proxy(/.*)$ $1 break;');
  });

  it('через прокси только чтение', () => {
    
    expect(nginx).toMatch(/limit_except GET HEAD \{/);
  });
});
