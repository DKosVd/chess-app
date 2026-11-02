import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Badge } from '@/components/ui/badge';
import { QUIET_TONE_CLASS, TONE } from '@/ui/tone';


describe('Плашка', () => {
  it('без варианта берёт акцентную пару палитры', () => {
    
    render(<Badge>7</Badge>);

    
    const badge = screen.getByText('7');
    for (const token of TONE.accent.split(' ')) expect(badge.className).toContain(token);
    expect(badge.className).not.toContain('text-ink-3');
  });

  it('тихая подпись остаётся доступной явным вариантом', () => {
    
    render(<Badge variant="quiet">код</Badge>);

    
    expect(screen.getByText('код').className).toContain(QUIET_TONE_CLASS.split(' ')[2]!);
  });
});
