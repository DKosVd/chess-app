import { existsSync, readFileSync, statSync } from 'node:fs';
import { describe, expect, it } from 'vitest';


const CSS = readFileSync(new URL('./fonts.css', import.meta.url), 'utf8');
const PUBLIC_DIR = new URL('../../public/', import.meta.url);

const declared = [...CSS.matchAll(/url\('(\/fonts\/[^']+)'\)/g)].map((match) => match[1]);

describe('Шрифты редизайна', () => {
  it('каждый объявленный файл существует и не пуст', () => {
    expect(declared.length).toBeGreaterThan(0);
    for (const path of declared) {
      const file = new URL(`.${path}`, PUBLIC_DIR);
      expect(existsSync(file), path).toBe(true);
      expect(statSync(file).size, path).toBeGreaterThan(0);
    }
  });

  it('интерфейс набран Manrope, заголовки — Nunito, Golos убран', () => {
    expect(CSS).toContain("font-family: 'Manrope'");
    expect(CSS).toContain("font-family: 'Nunito'");
    expect(CSS).not.toContain("font-family: 'Golos Text'");
  });
});
