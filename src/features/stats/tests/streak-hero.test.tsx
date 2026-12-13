import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { StreakHero } from '@/features/stats/components/streak-hero';
import { STR } from '@/ui/strings';


describe('Серия на «Заданиях дня»', () => {
  it('называет число дней и склоняет слово', () => {
    
    render(<StreakHero streak={3} history={[]} today="2026-12-13" />);

    
    expect(screen.getByText('3')).toBeInTheDocument();
    expect(screen.getByText(STR.home.streakForms.few)).toBeInTheDocument();
  });

  it('показывает неделю и подписывает дни для скринридера', () => {
    
    render(<StreakHero streak={1} history={[{ date: '2026-12-13' }]} today="2026-12-13" />);

    
    const days = screen.getAllByRole('listitem');
    expect(days).toHaveLength(7);
    const today = days.find((day) => day.getAttribute('aria-current') === 'date');
    expect(today).toBeDefined();
    expect(today!.getAttribute('aria-label')).toContain(STR.home.streakWeekToday);
  });

  it('ведёт к подробностям только когда адрес дан', () => {
    
    const { rerender } = render(<StreakHero streak={0} history={[]} today="2026-12-13" />);
    expect(screen.queryByRole('link', { name: STR.home.streakDetails })).toBeNull();

    
    rerender(<StreakHero streak={0} history={[]} today="2026-12-13" detailsHref="/stats" />);

    
    expect(screen.getByRole('link', { name: STR.home.streakDetails })).toHaveAttribute(
      'href',
      '/stats',
    );
  });
});
