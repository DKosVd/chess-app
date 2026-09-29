import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { STR } from '@/ui/strings';
import { RatingChart, ratingPointsFrom } from './rating-chart';



describe('Статистика: график рейтинга', () => {
  it('точки истории фильтруются по рейтингу и сортируются по дате', () => {
    
    const history = [
      { date: '2026-09-14', ratingAfter: 1500 },
      { date: '2026-09-13' },
      { date: '2026-09-12', ratingAfter: 1488 },
    ];

    
    const points = ratingPointsFrom(history);

    
    expect(points).toEqual([
      { at: '2026-09-12', rating: 1488 },
      { at: '2026-09-14', rating: 1500 },
    ]);
  });

  it('без точек графика нет вовсе', () => {
    
    expect(ratingPointsFrom([])).toEqual([]);
    const { container } = render(<RatingChart points={[]} />);
    expect(container).toBeEmptyDOMElement();
  });

  it('ровная линия не ломает масштаб, а последнее значение подписано', () => {
    
    const points = [
      { at: '2026-09-13', rating: 1500 },
      { at: '2026-09-14', rating: 1500 },
    ];

    
    render(<RatingChart points={points} />);

    
    const chart = screen.getByRole('img', { name: STR.stats.chartAria });
    expect(chart.querySelector('path.text-accent-text')).not.toBeNull();
    expect(within(chart).getAllByText('1500').length).toBeGreaterThan(0);
  });

  it('одна точка — тоже линия (деление на ноль исключено)', () => {
    
    render(<RatingChart points={[{ at: '2026-09-14', rating: 1488 }]} />);

    
    const chart = screen.getByRole('img', { name: STR.stats.chartAria });
    expect(within(chart).getAllByText('14.09')).toHaveLength(2);
  });
});
