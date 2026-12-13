import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';


const CSS = readFileSync(new URL('./tokens.css', import.meta.url), 'utf8');

type Tokens = Record<string, string>;

function tokensOf(selector: string): Tokens {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const block = CSS.match(new RegExp(`${escaped}\\s*\\{([\\s\\S]*?)\\}`));
  if (!block) throw new Error(`В tokens.css нет блока ${selector}`);

  const tokens: Tokens = {};
  for (const match of block[1].matchAll(/--([\w-]+)\s*:\s*([^;]+);/g)) {
    tokens[match[1]] = match[2].trim();
  }
  return tokens;
}

function channel(value: number): number {
  return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
}

function luminance(hex: string): number {
  const [r, g, b] = hex
    .replace('#', '')
    .match(/../g)!
    .map((part) => channel(Number.parseInt(part, 16) / 255));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(foreground: string, background: string): number {
  const [light, dark] = [luminance(foreground), luminance(background)].sort((a, b) => b - a);
  return (light + 0.05) / (dark + 0.05);
}

const PAIRS = [
  { name: 'основной текст на панели', fg: 'ink', bg: 'surface' },
  { name: 'вторичный текст на поле', fg: 'ink-2', bg: 'surface-2' },
  { name: 'метаданные на выбранной строке', fg: 'ink-3', bg: 'surface-3' },
  { name: 'подпись на заливке действия', fg: 'accent-ink', bg: 'accent' },
  { name: 'акцентный текст на панели', fg: 'accent-text', bg: 'surface' },
  { name: 'подпись на заливке цвета ссылок', fg: 'accent-on-text', bg: 'accent-text' },
  { name: 'акцентный текст на выбранной строке', fg: 'accent-text', bg: 'surface-3' },
  { name: 'подпись на крупной области', fg: 'accent-ink', bg: 'accent-deep' },
  { name: 'вторичный текст на крупной области', fg: 'accent-ink-2', bg: 'accent-deep' },
] as const;

describe.each([
  ['тёмная', ':root'],
  ['светлая', "[data-theme='light']"],
] as const)('Палитра: %s тема', (_theme, selector) => {
  const tokens = tokensOf(selector);

  it.each(PAIRS)('$name — не ниже AA 4.5:1', ({ fg, bg }) => {
    const foreground = tokens[fg];
    const background = tokens[bg];
    expect(foreground, `нет токена --${fg}`).toBeDefined();
    expect(background, `нет токена --${bg}`).toBeDefined();
    expect(contrast(foreground!, background!)).toBeGreaterThanOrEqual(4.5);
  });
});


describe('Свечение страницы', () => {
  it('живёт в тёмной теме и гасится в светлой', () => {
    expect(tokensOf(':root')['glow-page']).toBe('#2c382a');
    expect(tokensOf("[data-theme='light']")['glow-page']).toBe('transparent');
  });
});
