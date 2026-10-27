import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { ROUTES } from '@/routes';



type ManifestIcon = { src: string; sizes: string; type: string; purpose?: string };

interface ManifestShortcut {
  name: string;
  url: string;
  icons?: ManifestIcon[];
}

interface Manifest {
  name?: string;
  short_name?: string;
  description?: string;
  start_url?: string;
  scope?: string;
  handle_links?: string;
  display?: string;
  lang?: string;
  theme_color?: string;
  background_color?: string;
  icons?: ManifestIcon[];
  shortcuts?: ManifestShortcut[];
}

const manifest = JSON.parse(
  readFileSync(
    fileURLToPath(new URL('../../public/manifest.webmanifest', import.meta.url)),
    'utf8',
  ),
) as Manifest;

const html = readFileSync(fileURLToPath(new URL('../../index.html', import.meta.url)), 'utf8');

describe('PWA: манифест', () => {
  it('обязательные поля на месте', () => {
    
    expect(manifest.name).toBeTruthy();
    expect(manifest.short_name).toBeTruthy();
    expect(manifest.start_url).toBe('/');
    expect(manifest.scope).toBe('/');
    
    
    
    
    expect(manifest.handle_links).toBe('browser');
    expect(manifest.display).toBe('standalone');
    expect(manifest.lang).toBe('ru');
    expect(manifest.theme_color).toMatch(/^#/);
    expect(manifest.background_color).toMatch(/^#/);
  });

  it('есть иконки 192 и 512 и хотя бы одна maskable', () => {
    const icons = manifest.icons ?? [];
    const sizes = icons.map((icon) => icon.sizes);
    expect(sizes).toContain('192x192');
    expect(sizes).toContain('512x512');
    
    expect(icons.some((icon) => icon.purpose === 'maskable')).toBe(true);
  });

  it('иконки — PNG из корня приложения', () => {
    for (const icon of manifest.icons ?? []) {
      expect(icon.type, icon.src).toBe('image/png');
      expect(icon.src.startsWith('/'), icon.src).toBe(true);
    }
  });

  it('быстрые действия ведут на существующие маршруты', () => {
    
    
    expect(manifest.shortcuts?.length).toBeGreaterThan(0);
    const known = new Set<string>(Object.values(ROUTES));
    for (const shortcut of manifest.shortcuts ?? []) {
      expect(shortcut.name, shortcut.url).toBeTruthy();
      expect(known.has(shortcut.url), shortcut.url).toBe(true);
      expect(shortcut.icons?.length, shortcut.url).toBeGreaterThan(0);
    }
  });
});

describe('PWA: index.html', () => {
  it('подключает манифест, favicon и apple-touch-icon', () => {
    expect(html).toContain('rel="manifest"');
    expect(html).toContain('rel="icon"');
    expect(html).toContain('rel="apple-touch-icon"');
  });

  it('включает standalone-режим для iOS', () => {
    expect(html).toContain('name="apple-mobile-web-app-capable"');
    expect(html).toContain('name="apple-mobile-web-app-title"');
  });

  it('theme-color задан (его перекрашивает `useTheme` под тему)', () => {
    expect(html).toContain('name="theme-color"');
  });

  it('включает `viewport-fit=cover` — иначе `env(safe-area-*)` на iOS равен нулю', () => {
    expect(html).toContain('viewport-fit=cover');
  });

  it('стартовые экраны iOS подключены и картинки на месте', () => {
    
    
    const hrefs = [...html.matchAll(/rel="apple-touch-startup-image"[\s\S]*?href="([^"]+)"/g)].map(
      (match) => match[1] as string,
    );
    expect(hrefs.length).toBeGreaterThan(0);
    for (const href of hrefs) {
      expect(existsSync(fileURLToPath(new URL(`../../public${href}`, import.meta.url))), href).toBe(
        true,
      );
    }
  });
});


describe('PWA: иконка приложения', () => {
  const logo = readFileSync(
    fileURLToPath(new URL('../../public/logo.svg', import.meta.url)),
    'utf8',
  );
  const pawn = readFileSync(
    fileURLToPath(new URL('../../public/pieces/default/wp.svg', import.meta.url)),
    'utf8',
  );

  it('логотип собран из пешки набора фигур', () => {
    
    const paths = [...logo.matchAll(/<path\b[^>]*?\sd="([^"]+)"/g)].map((match) => match[1]);
    expect(paths.length).toBeGreaterThan(0);
    for (const path of paths) {
      expect(pawn.includes(path as string), 'путь в logo.svg не из набора фигур').toBe(true);
    }
  });

  it('фон полноформатный, а пешка внутри safe zone маски', () => {
    
    expect(logo).toContain('<rect width="512" height="512"');
    const nested = logo.match(/<svg x="\d+" y="\d+" width="\d+" height="(\d+)"/);
    expect(nested).not.toBeNull();
    expect(Number(nested?.[1]) / 512).toBeLessThan(0.8);
  });

  it('размеры PWA-иконок, apple-touch и favicon на месте', () => {
    
    for (const file of [
      'pwa-64x64.png',
      'pwa-192x192.png',
      'pwa-512x512.png',
      'apple-touch-icon-180x180.png',
      'favicon.ico',
    ]) {
      expect(
        existsSync(fileURLToPath(new URL(`../../public/${file}`, import.meta.url))),
        file,
      ).toBe(true);
    }
  });
});
