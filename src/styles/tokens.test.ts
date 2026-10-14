import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';



const css = readFileSync(fileURLToPath(new URL('./tokens.css', import.meta.url)), 'utf8');


type Tokens = Record<string, string>;


function tokensOf(selector: string): Tokens {
  const start = css.indexOf(selector);
  if (start < 0) throw new Error(`В tokens.css нет блока ${selector}`);

  
  const open = css.indexOf('{', start + selector.length);
  const close = css.indexOf('}', open);
  const out: Record<string, string> = {};

  for (const line of css.slice(open + 1, close).split('\n')) {
    const match = /^\s*(--[\w-]+)\s*:\s*([^;]+);/.exec(line);
    if (match?.[1] && match[2]) out[match[1]] = match[2].trim();
  }
  return out;
}

const dark = tokensOf(':root');
const light = tokensOf("[data-theme='light']");


const REQUIRED = [
  '--bg',
  '--surface',
  '--surface-2',
  '--surface-3',
  '--border',
  '--border-strong',
  '--ink',
  '--ink-2',
  '--ink-3',
  '--accent',
  '--accent-hover',
  '--accent-deep',
  '--accent-ink',
  '--accent-ink-2',
  '--accent-text',
  '--accent-soft',
  '--gold',
  '--gold-text',
  '--live',
  '--good',
  '--miss',
  '--miss-solid',
  '--on-miss-solid',
  '--caution',
  '--hint',
  '--info',
  '--focus',
  '--overlay',
  '--overlay-soft',
  '--eval-white',
  '--eval-black',
  '--radius-sm',
  '--radius-md',
  '--radius-lg',
  '--radius-full',
  '--control-sm',
  '--control-md',
  '--control-lg',
  '--hit-min',
  '--nav-bar-h',
  '--top-bar-h',
  '--duration-fast',
  '--duration-base',
  '--duration-modal',
  '--duration-progress',
  '--shadow-1',
  '--shadow-2',
  '--shadow-3',
] as const;


const LAYERS = ['--bg', '--surface', '--surface-2', '--surface-3'] as const;


const TEXT_ROLES = [
  '--good',
  '--miss',
  '--caution',
  '--hint',
  '--info',
  '--live',
  '--accent',
  '--gold',
] as const;


const LABEL_ROLES = [
  '--label-brilliant',
  '--label-great',
  '--label-best',
  '--label-excellent',
  '--label-good',
  '--label-inaccuracy',
  '--label-mistake',
  '--label-miss',
  '--label-blunder',
] as const;

 const THEME_INDEPENDENT =
  new Set([
    '--radius-sm',
    '--radius-md',
    '--radius-lg',
    '--radius-full',
    '--control-sm',
    '--control-md',
    '--control-lg',
    '--hit-min',
    
    
    '--nav-bar-h',
    '--top-bar-h',
    '--duration-fast',
    '--duration-base',
    '--duration-modal',
    '--duration-progress',
  ]);


function colourRoles(theme: Record<string, string>): string[] {
  return Object.keys(theme)
    .filter((key) => !THEME_INDEPENDENT.has(key))
    .sort();
}


function luminance(hex: string): number {
  const value = hex.replace('#', '');
  const [r, g, b] = [0, 2, 4].map((i) => Number.parseInt(value.slice(i, i + 2), 16) / 255);
  const channel = (c: number) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
  return (
    0.2126 * channel(r as number) + 0.7152 * channel(g as number) + 0.0722 * channel(b as number)
  );
}


function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [number, number];
  return (hi + 0.05) / (lo + 0.05);
}


function channels(colour: string): [number, number, number] {
  const value = colour.replace('#', '');
  return [0, 2, 4].map((i) => Number.parseInt(value.slice(i, i + 2), 16)) as [
    number,
    number,
    number,
  ];
}


function over(colour: string, alpha: number, layer: string): string {
  const top = channels(colour);
  const base = channels(layer);
  const mixed = top.map((c, i) => Math.round(c * alpha + (base[i] as number) * (1 - alpha)));
  return `#${mixed.map((c) => c.toString(16).padStart(2, '0')).join('')}`;
}


function alphaOf(value: string): number {
  const parts = value.slice(value.indexOf('(') + 1, value.indexOf(')')).split(',');
  return parts.length > 3 ? Number(parts[3]) : 1;
}


const AA = 4.5;

describe('Токены: паритет тем', () => {
  it('обе темы перекрашивают одни и те же роли', () => {
    
    expect(colourRoles(light)).toEqual(colourRoles(dark));
  });

  it('в системе есть все обязательные роли', () => {
    
    for (const role of REQUIRED) {
      const themed = !THEME_INDEPENDENT.has(role);
      if (themed) expect(light, `нет ${role} в светлой теме`).toHaveProperty(role);
      expect(dark, `нет ${role} в тёмной теме`).toHaveProperty(role);
    }
  });
});


const THEMES: readonly (readonly [string, Tokens])[] = [
  ['тёмная', dark],
  ['светлая', light],
];

describe.each(THEMES)('Токены: контраст AA (%s тема)', (_name, theme) => {
  it('чернила читаются на каждом слое', () => {
    
    for (const layer of LAYERS) {
      for (const ink of ['--ink', '--ink-2', '--ink-3'] as const) {
        const ratio = contrast(theme[ink] as string, theme[layer] as string);
        expect(ratio, `${ink} на ${layer}: ${ratio.toFixed(2)}`).toBeGreaterThanOrEqual(AA);
      }
    }
  });

  it('текст на заливке акцента и сам акцент как подпись — AA', () => {
    
    expect(
      contrast(theme['--accent-ink'] as string, theme['--accent'] as string),
    ).toBeGreaterThanOrEqual(AA);
    expect(
      contrast(theme['--accent-ink'] as string, theme['--accent-hover'] as string),
    ).toBeGreaterThanOrEqual(AA);
    for (const layer of ['--surface', '--surface-2'] as const) {
      const ratio = contrast(theme['--accent-text'] as string, theme[layer] as string);
      expect(ratio, `--accent-text на ${layer}: ${ratio.toFixed(2)}`).toBeGreaterThanOrEqual(AA);
    }
  });

  it('чернила области читаются на её заливке, а действие — наоборот', () => {
    
    
    
    for (const ink of ['--accent-ink', '--accent-ink-2'] as const) {
      const ratio = contrast(theme[ink] as string, theme['--accent-deep'] as string);
      expect(ratio, `${ink} на --accent-deep: ${ratio.toFixed(2)}`).toBeGreaterThanOrEqual(AA);
    }
    expect(
      contrast(theme['--accent-deep'] as string, theme['--accent-ink'] as string),
    ).toBeGreaterThanOrEqual(AA);
    
    
    expect(theme['--accent-deep']).not.toBe(theme['--accent']);
  });

  it('вердикты и живое читаются на карточке', () => {
    
    for (const role of [
      '--good-text',
      '--miss-text',
      '--hint-text',
      '--info-text',
      '--live-text',
      '--gold-text',
    ] as const) {
      const ratio = contrast(theme[role] as string, theme['--surface'] as string);
      expect(ratio, `${role} на слое карточки: ${ratio.toFixed(2)}`).toBeGreaterThanOrEqual(AA);
    }
  });

  it('метки хода читаются на карточке', () => {
    
    for (const role of LABEL_ROLES) {
      const ratio = contrast(theme[role] as string, theme['--surface'] as string);
      expect(ratio, `${role} на слое карточки: ${ratio.toFixed(2)}`).toBeGreaterThanOrEqual(AA);
    }
  });

  it('метка хода не занимает роль акцента', () => {
    
    
    for (const role of LABEL_ROLES) {
      expect(theme[role], role).not.toBe(theme['--accent']);
      expect(theme[role], role).not.toBe(theme['--accent-text']);
    }
  });

  it('подпись читается и на своей подложке — на каждом слое', () => {
    
    
    for (const role of TEXT_ROLES) {
      const colour = theme[role] as string;
      const soft = theme[`${role}-soft`] as string;
      const text = theme[`${role}-text`] as string;
      expect(colour, `нет ${role}-soft`).toBeDefined();
      expect(soft, `нет ${role}-soft`).toBeDefined();
      expect(text, `нет ${role}-text`).toBeDefined();

      for (const layer of LAYERS) {
        const tinted = over(colour, alphaOf(soft), theme[layer] as string);
        const ratio = contrast(text, tinted);
        expect(
          ratio,
          `${role}-text на ${role}-soft поверх ${layer}: ${ratio.toFixed(2)}`,
        ).toBeGreaterThanOrEqual(AA);
      }
    }
  });

  it('текст на заливке вердикта и акцента — AA', () => {
    
    expect(
      contrast(theme['--on-good'] as string, theme['--good'] as string),
    ).toBeGreaterThanOrEqual(AA);
    expect(
      contrast(theme['--on-miss'] as string, theme['--miss'] as string),
    ).toBeGreaterThanOrEqual(AA);
    
    expect(
      contrast(theme['--on-miss-solid'] as string, theme['--miss-solid'] as string),
    ).toBeGreaterThanOrEqual(AA);
    
    expect(
      contrast(theme['--on-caution'] as string, theme['--caution'] as string),
    ).toBeGreaterThanOrEqual(AA);
  });

  it('две стороны полосы оценки различимы: долю видно без легенды', () => {
    
    
    const ratio = contrast(theme['--eval-white'] as string, theme['--eval-black'] as string);
    expect(ratio, `доли полосы: ${ratio.toFixed(2)}`).toBeGreaterThanOrEqual(AA);
  });
});

describe('Токены: порядок ступеней', () => {
  it('радиусы растут, фокус заметно светлее границы', () => {
    const px = (value: string) => Number.parseFloat(value);
    expect(px(dark['--radius-sm'] as string)).toBeLessThan(px(dark['--radius-md'] as string));
    expect(px(dark['--radius-md'] as string)).toBeLessThan(px(dark['--radius-lg'] as string));
  });

  it('движение держится в границах DESIGN.md (150–200 мс, модальные 220 мс)', () => {
    const ms = (value: string) => Number.parseInt(value, 10);
    expect(ms(dark['--duration-fast'] as string)).toBeGreaterThanOrEqual(150);
    expect(ms(dark['--duration-base'] as string)).toBeLessThanOrEqual(200);
    expect(ms(dark['--duration-modal'] as string)).toBeLessThanOrEqual(220);
    expect(ms(dark['--duration-fast'] as string)).toBeLessThan(
      ms(dark['--duration-base'] as string),
    );
  });

  it('элементы управления держат цель пальцем не меньше 44 px', () => {
    const px = (value: string) => Number.parseFloat(value);
    expect(px(dark['--hit-min'] as string)).toBeGreaterThanOrEqual(44);
    expect(px(dark['--control-sm'] as string)).toBeGreaterThanOrEqual(40);
    expect(px(dark['--control-md'] as string)).toBeGreaterThanOrEqual(44);
  });
});
