


export const THEME_CHOICES = ['system', 'paper', 'negative'] as const;

export type ThemeChoice = (typeof THEME_CHOICES)[number];


export type ResolvedTheme = 'paper' | 'negative';


export const THEME_ATTR = 'data-theme';


export const NEGATIVE_MEDIA_QUERY = '(prefers-color-scheme: dark)';

export function isThemeChoice(value: unknown): value is ThemeChoice {
  return typeof value === 'string' && (THEME_CHOICES as readonly string[]).includes(value);
}


export function nextThemeChoice(choice: ThemeChoice): ThemeChoice {
  const index = THEME_CHOICES.indexOf(choice);
  return THEME_CHOICES[(index + 1) % THEME_CHOICES.length]!;
}


export function resolveTheme(choice: ThemeChoice, prefersNegative: boolean): ResolvedTheme {
  if (choice === 'system') return prefersNegative ? 'negative' : 'paper';
  return choice;
}


export function readStoredChoice(raw: string | null): ThemeChoice {
  return isThemeChoice(raw) ? raw : 'system';
}
