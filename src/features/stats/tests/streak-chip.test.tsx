import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { StreakChip } from '@/features/stats/components/streak-chip';


describe('Стрик меткой', () => {
  it('на серии — акцентная метка: число на экране, фраза для скринридера', () => {
    
    render(<StreakChip days={3} />);

    
    const phrase = screen.getByText('дня подряд');
    expect(phrase.className).toContain('sr-only');
    const chip = phrase.parentElement!;
    expect(chip.className).toContain('bg-accent-soft');
    expect(chip.textContent).toBe('3дня подряд');
  });

  it('ноль — тихая метка, но с места не уходит', () => {
    
    render(<StreakChip days={0} />);

    
    const chip = screen.getByText('дней подряд').parentElement!;
    expect(chip.className).toContain('bg-surface-2');
    expect(chip.className).not.toContain('bg-accent-soft');
    expect(chip.textContent).toBe('0дней подряд');
  });

  it('согласование не врёт на границах 21 и 11', () => {
    
    const twentyOne = render(<StreakChip days={21} />);

    
    expect(screen.getByText('день подряд')).toBeInTheDocument();
    twentyOne.unmount();

    render(<StreakChip days={11} />);

    
    expect(screen.getByText('дней подряд')).toBeInTheDocument();
  });
});
