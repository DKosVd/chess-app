import { existsSync, readFileSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { mediaSrcOf } from '@/lib/media-url';
import { CATALOG_COURSE_CARDS } from './catalog';
import { DEMO_COVER_ODD_URL, DEMO_COVER_URL, DEMO_VIDEO_URL } from './videos';




function publicFile(path: string): string {
  return fileURLToPath(new URL(`../../../public${path}`, import.meta.url));
}


const DEMO_URLS: [string, string][] = [
  ['видео', DEMO_VIDEO_URL],
  ['обложка по канону', DEMO_COVER_URL],
  ['обложка не по канону', DEMO_COVER_ODD_URL],
];

describe('Демо-медиа моков: адрес свой, файл на месте', () => {
  it('адрес — корневой путь своего домена, а не чужой хост', () => {
    for (const [what, url] of DEMO_URLS) {
      
      expect(url, what).toMatch(/^\/(?!\/)/);
      
      expect(mediaSrcOf(url, 'https://www.strong-moves.ru'), what).toBe(url);
    }
  });

  it('файлы по этим адресам существуют: в dev они и есть картинка', () => {
    for (const [what, url] of DEMO_URLS) {
      expect(existsSync(publicFile(url)), `${what}: public${url}`).toBe(true);
    }
  });

  it('обложки — в пропорции, которую заявляют: канон 4:3 и неканонический 16:9', () => {
    
    
    expect(readFileSync(publicFile(DEMO_COVER_URL), 'utf8')).toContain('width="1200" height="900"');
    expect(readFileSync(publicFile(DEMO_COVER_ODD_URL), 'utf8')).toContain(
      'width="1280" height="720"',
    );
  });

  it('видео — настоящий mp4, а не пустая заготовка', () => {
    const path = publicFile(DEMO_VIDEO_URL);

    
    expect(readFileSync(path).subarray(4, 8).toString('latin1')).toBe('ftyp');
    expect(statSync(path).size).toBeGreaterThan(10_000);
  });

  it('в демо-каталоге есть обложка не по канону — иначе её в dev не увидеть', () => {
    
    
    const urls = CATALOG_COURSE_CARDS.flatMap((card) => [card.cover?.url, card.coverUrl]);
    expect(urls).toContain(DEMO_COVER_ODD_URL);
  });
});
