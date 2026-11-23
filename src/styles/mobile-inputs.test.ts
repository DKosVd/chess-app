import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';


const CSS = readFileSync(fileURLToPath(new URL('./global.css', import.meta.url)), 'utf8');
const HTML = readFileSync(fileURLToPath(new URL('../../index.html', import.meta.url)), 'utf8');

describe('поля на телефоне', () => {
  it('на узком экране шрифт полей не меньше 16px — iOS не приближает сам', () => {
    const rule = /@media \(max-width: 640px\)[^{]*\{([\s\S]*?)\n\}/.exec(CSS)?.[1] ?? '';

    expect(rule).toContain('input');
    expect(rule).toContain('select');
    expect(rule).toContain('textarea');
    
    expect(rule).toContain('font-size: 1rem');
    expect(CSS).toMatch(/html\s*\{[^}]*font-size:\s*106\.25%/);
  });

  it('масштабирование пальцами не запрещено', () => {
    const viewport = /<meta name="viewport" content="([^"]+)"/.exec(HTML)?.[1] ?? '';

    expect(viewport).toContain('width=device-width');
    expect(viewport).not.toContain('user-scalable=no');
    expect(viewport).not.toContain('maximum-scale=1');
  });
});
