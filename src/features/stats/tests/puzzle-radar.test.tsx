import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it } from 'vitest';
import type { ProfileResponse, PuzzleTagRating } from '@/api/profile';
import { useProfileStore } from '@/features/profile/hooks/profile-store';
import { categoryNameOf } from '@/features/puzzles/utils/puzzle-ratings';
import { STR } from '@/ui/strings';
import { radarColorAt } from '@/features/stats/utils/radar-geometry';
import { PuzzleRadarCard } from '@/features/stats/components/puzzle-radar';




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


function legendButtons(): HTMLElement[] {
  return within(screen.getByRole('group', { name: STR.stats.radarToggleLabel })).getAllByRole(
    'button',
  );
}


function legendButton(label: string): HTMLElement {
  return screen.getByRole('button', { name: new RegExp(label) });
}


afterEach(() => {
  useProfileStore.setState({ profile: null, status: 'loading' });
});

describe('Статистика: многогранник по мотивам', () => {
  it('легенда — имена мотивов с партиями и их числа, фигура — цветные вершины', () => {
    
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

    
    const labels = legendButtons().map((button) => button.textContent);
    expect(labels).toEqual([
      `${labelOf('fork')}1520`,
      `${labelOf('mateIn1')}1480`,
      `${labelOf('endgame')}1600`,
    ]);

    
    expect(legendButtons().every((button) => button.getAttribute('aria-pressed') === 'true')).toBe(
      true,
    );
    const chart = screen.getByRole('img', { name: STR.stats.radarAria });
    expect(chart.querySelectorAll('polygon')).toHaveLength(4);
    
    expect(chart.querySelectorAll('line')).toHaveLength(3);
    const dots = [...chart.querySelectorAll('circle')];
    expect(dots).toHaveLength(3);
    expect(dots.map((dot) => dot.getAttribute('fill'))).toEqual([
      radarColorAt(0),
      radarColorAt(1),
      radarColorAt(2),
    ]);
  });

  it('выключенная ось гаснет в легенде и уходит с фигуры', async () => {
    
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

    
    await user.click(legendButton(labelOf('pin')));

    
    expect(legendButton(labelOf('pin'))).toHaveAttribute('aria-pressed', 'false');
    const chart = screen.getByRole('img', { name: STR.stats.radarAria });
    expect(chart.querySelectorAll('circle')).toHaveLength(3);

    
    await user.click(legendButton(labelOf('pin')));

    
    expect(legendButton(labelOf('pin'))).toHaveAttribute('aria-pressed', 'true');
    expect(chart.querySelectorAll('circle')).toHaveLength(4);
  });

  it('меньше трёх включённых осей — вместо формы объяснение', async () => {
    
    const user = userEvent.setup();
    seedProfile(
      [themeTag('fork', 9, 1520), themeTag('mateIn1', 5, 1480), themeTag('endgame', 3, 1600)],
      'ready',
    );
    render(<PuzzleRadarCard />);

    
    await user.click(legendButton(labelOf('endgame')));

    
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
