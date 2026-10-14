import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { buttonVariants } from '@/components/ui/button';


const VARIANTS = ['secondary', 'outline', 'destructive', 'caution', 'success'] as const;

const source = readFileSync(fileURLToPath(new URL('./button.tsx', import.meta.url)), 'utf8');

describe('Кнопки: фон или рамка — у всех, кроме иконок и служебных', () => {
  it('действие без фона и рамки не бывает: они есть у всех вариантов действий', () => {
    for (const variant of ['default', ...VARIANTS] as const) {
      const classes = buttonVariants({ variant });
      const visible = classes.includes('bg-') || classes.includes('border');
      expect(visible, `${variant}: ${classes}`).toBe(true);
    }
  });

  it('ghost остаётся тихим: ни заливки, ни рамки', () => {
    const classes = buttonVariants({ variant: 'ghost' });
    
    
    const tokens = classes.split(' ');
    expect(tokens.filter((token) => token.startsWith('bg-'))).toEqual([]);
    expect(tokens.filter((token) => token.startsWith('border'))).toEqual([]);
    
    expect(source).toMatch(/ghost:/);
  });

  it('красная кнопка залита вердиктом и несёт свою пару чернил', () => {
    const classes = buttonVariants({ variant: 'destructive' });
    
    
    
    expect(classes).toContain('bg-miss-solid');
    expect(classes).toContain('text-on-miss-solid');
  });
});
