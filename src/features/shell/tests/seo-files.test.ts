import { existsSync, statSync } from 'node:fs';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { SITE_ORIGIN } from '@/constants';
import { LEGAL_DOC_IDS, LEGAL_DOC_PATHS } from '@/features/legal/constants';
import { LEGAL } from '@/ui/legal';
import { STR } from '@/ui/strings';



const fileUrl = (relative: string) => new URL(`../../../../${relative}`, import.meta.url);
const read = (relative: string) => readFileSync(fileURLToPath(fileUrl(relative)), 'utf8');


const isoRevision = LEGAL.revision.split('.').reverse().join('-');

describe('Файлы для поисковиков', () => {
  it('robots.txt открывает документы и закрывает приложение и API', () => {
    const robots = read('public/robots.txt');
    expect(robots).toContain('Allow: /legal/');
    
    
    expect(robots).toContain('Allow: /sitemap.xml');
    expect(robots).toContain('Allow: /og-cover.jpg');
    expect(robots).toContain('Disallow: /');
    expect(robots).toContain('Disallow: /api/');
    expect(robots).toContain(`Sitemap: ${SITE_ORIGIN}/sitemap.xml`);
  });

  it('sitemap.xml содержит ровно публичные документы комплекта и их дату редакции', () => {
    const sitemap = read('public/sitemap.xml');
    const locs = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/gu)].map((match) => match[1]);
    const expected = LEGAL_DOC_IDS.map((id) => `${SITE_ORIGIN}${LEGAL_DOC_PATHS[id]}`);

    expect(new Set(locs)).toEqual(new Set(expected));
    expect(locs).toHaveLength(expected.length);

    const lastmods = [...sitemap.matchAll(/<lastmod>([^<]+)<\/lastmod>/gu)].map(
      (match) => match[1],
    );
    expect(lastmods).toHaveLength(expected.length);
    for (const date of lastmods) expect(date).toBe(isoRevision);
  });

  it('index.html: язык, описание и og/twitter-мета для превью ссылки', () => {
    const html = read('index.html');
    expect(html).toContain('lang="ru"');
    expect(html).toContain(STR.meta.description);
    expect(html).toContain('property="og:title"');
    expect(html).toContain(`property="og:image" content="${SITE_ORIGIN}/og-cover.jpg"`);
    expect(html).toContain('name="twitter:card" content="summary_large_image"');
    expect(existsSync(fileURLToPath(fileUrl('public/og-cover.jpg')))).toBe(true);
    expect(statSync(fileURLToPath(fileUrl('public/og-cover.jpg'))).size).toBeGreaterThan(10_000);
  });
});
