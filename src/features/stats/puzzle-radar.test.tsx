import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it } from 'vitest';
import type { ProfileResponse, PuzzleTagRating } from '@/api/profile';
import { useProfileStore } from '@/features/profile/profile-store';
import { categoryNameOf } from '@/features/puzzles/puzzle-ratings';
import { STR } from '@/ui/strings';
import { PuzzleRadarCard } from './puzzle-radar';




function themeTag(tag: string, games: number, rating: number): PuzzleTagRating {
  return { kind: 'theme', tag, rating, deviation: 90, volatility: 0.06, games };
}


function seedProfile(tags: PuzzleTagRating[], status: 'ready' | 'loading' | 'error') {
  useProfileStore.setState({
    profile: { puzzles: { rating: 1500, ratingDeviation: 80, games: 40, tags } } as ProfileResponse,
    status,
  });
}


function labelOf(tag: string): string {
  return categoryNameOf('theme', tag);
}


function axisButtons(): HTMLElement[] {
  return within(screen.getByRole('group', { name: STR.stats.radarToggleLabel })).getAllByRole(
    'button',
  );
}


afterEach(() => {
  useProfileStore.setState({ profile: null, status: 'loading' });
});

describe('Статистика: многогранник по мотивам', () => {
  it('оси — мотивы с партиями, а форма нарисована', () => {
    
    seedProfile(
      [
        themeTag('fork', 9, 1520),
        themeTag('mateIn1', 5, 1480),
        themeTag('endgame', 3, 1600),
        themeTag('promotion', 0, 1400),
      ],
      'ready',
    );

    
    render(<PuzzleRadarCard />);

    
    const labels = axisButtons().map((button) => button.textContent);
    expect(labels).toEqual([labelOf('fork'), labelOf('mateIn1'), labelOf('endgame')]);

    
    expect(axisButtons().every((button) => button.getAttribute('aria-pressed') === 'true')).toBe(
      true,
    );
    const chart = screen.getByRole('img', { name: STR.stats.radarAria });
    
    expect(chart.querySelectorAll('polygon')).toHaveLength(3);
    expect(within(chart).getByText(labelOf('fork'))).toBeInTheDocument();
  });

  it('ось можно выключить и вернуть: форма перестраивается', async () => {
    
    const user = userEvent.setup();
    seedProfile(
      [
        themeTag('fork', 9, 1520),
        themeTag('mateIn1', 5, 1480),
        themeTag('endgame', 3, 1600),
        themeTag('pin', 2, 1440),
      ],
      'ready',
    );
    render(<PuzzleRadarCard />);

    
    await user.click(screen.getByRole('button', { name: labelOf('pin') }));

    
    expect(screen.getByRole('button', { name: labelOf('pin') })).toHaveAttribute(
      'aria-pressed',
      'false',
    );
    expect(screen.getByRole('img', { name: STR.stats.radarAria })).toBeInTheDocument();

    
    await user.click(screen.getByRole('button', { name: labelOf('pin') }));

    
    expect(screen.getByRole('button', { name: labelOf('pin') })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
  });

  it('меньше трёх включённых осей — вместо формы объяснение', async () => {
    
    const user = userEvent.setup();
    seedProfile(
      [themeTag('fork', 9, 1520), themeTag('mateIn1', 5, 1480), themeTag('endgame', 3, 1600)],
      'ready',
    );
    render(<PuzzleRadarCard />);

    
    await user.click(screen.getByRole('button', { name: labelOf('endgame') }));

    
    expect(screen.queryByRole('img', { name: STR.stats.radarAria })).not.toBeInTheDocument();
    expect(screen.getByText(STR.stats.radarNeedAxes)).toBeInTheDocument();
  });

  it('мотивов меньше трёх — пустое состояние вместо графика', () => {
    
    seedProfile([themeTag('fork', 2, 1520), themeTag('pin', 1, 1480)], 'ready');

    
    render(<PuzzleRadarCard />);

    
    expect(screen.getByText(STR.stats.radarEmpty)).toBeInTheDocument();
    expect(
      screen.queryByRole('group', { name: STR.stats.radarToggleLabel }),
    ).not.toBeInTheDocument();
  });

  it('сбой профиля — ошибка в карточке, а не пустой график', () => {
    
    seedProfile([], 'error');

    
    render(<PuzzleRadarCard />);

    
    expect(screen.getByRole('alert')).toHaveTextContent(STR.stats.errorLoad);
  });

  it('пока профиль не загружен, показываем загрузку', () => {
    
    seedProfile([], 'loading');

    
    render(<PuzzleRadarCard />);

    
    expect(screen.getByRole('status')).toHaveTextContent(STR.common.loading);
  });
});
