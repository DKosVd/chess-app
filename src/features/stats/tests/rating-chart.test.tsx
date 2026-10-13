import { fireEvent, render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import type { DailyRatingChange } from '@/api/progress';
import { STR } from '@/ui/strings';
import { CHART_H, CHART_W, chartGeometry } from '@/features/stats/utils/chart-geometry';
import {
  RatingChart,
  chartPointLabel,
  ratingPointsFrom,
} from '@/features/stats/components/rating-chart';


function change(date: string, over: Partial<DailyRatingChange> = {}): DailyRatingChange {
  return { date, ratingBefore: 1500, ratingAfter: 1500, delta: 0, ratedPositions: 1, ...over };
}


function chartOf(): HTMLElement {
  const chart = screen.getByRole('group', { name: STR.stats.chartAria });
  chart.getBoundingClientRect = () =>
    ({
      left: 0,
      top: 0,
      width: CHART_W,
      height: CHART_H,
      right: CHART_W,
      bottom: CHART_H,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    }) as DOMRect;
  return chart;
}


const tooltip = () => document.querySelector('[data-chart-tooltip]') as HTMLElement | null;


function hoverPoint(points: { at: string; rating: number; delta: number | null }[], index: number) {
  const coords = chartGeometry(points)!.coords;
  fireEvent.mouseMove(chartOf(), { clientX: coords[index]!.x });
}



describe('Статистика: график рейтинга', () => {
  it('порядок точек не зависит от того, как отсортировал сервер', () => {
    
    const history = [
      change('2026-09-20', { ratingAfter: 1520 }),
      change('2026-09-10', { ratingAfter: 1480 }),
      change('2026-09-15', { ratingAfter: 1500 }),
    ];

    
    const points = ratingPointsFrom(history);

    
    expect(points.map((p) => p.at)).toEqual(['2026-09-10', '2026-09-15', '2026-09-20']);
  });

  it('точки истории фильтруются по рейтингу и сортируются по дате', () => {
    
    const history = [
      change('2026-09-15', { ratingAfter: 1505, delta: undefined as unknown as number }),
      change('2026-09-14', { ratingAfter: 1500, delta: 12 }),
      { ...change('2026-09-13'), ratingAfter: undefined as unknown as number },
      change('2026-09-12', { ratingAfter: 1488, delta: undefined as unknown as number }),
    ];

    
    const points = ratingPointsFrom(history);

    
    
    expect(points).toEqual([
      { at: '2026-09-12', rating: 1488, delta: null },
      { at: '2026-09-14', rating: 1500, delta: 12 },
      { at: '2026-09-15', rating: 1505, delta: null },
    ]);
  });

  it('без точек графика нет вовсе', () => {
    
    expect(ratingPointsFrom([])).toEqual([]);
    const { container } = render(<RatingChart points={[]} />);
    expect(container).toBeEmptyDOMElement();
  });

  it('ровная линия не ломает масштаб, а последнее значение подписано', () => {
    
    const points = [
      { at: '2026-09-13', rating: 1500, delta: null },
      { at: '2026-09-14', rating: 1500, delta: 0 },
    ];

    
    render(<RatingChart points={points} />);

    
    const chart = chartOf();
    expect(chart.querySelector('path.text-accent-text')).not.toBeNull();
    expect(within(chart).getAllByText('1500').length).toBeGreaterThan(0);
  });

  it('одна точка — тоже линия (деление на ноль исключено)', () => {
    
    render(<RatingChart points={[{ at: '2026-09-14', rating: 1488, delta: 8 }]} />);

    
    const chart = chartOf();
    expect(within(chart).getAllByText('14.09')).toHaveLength(2);
  });

  it('график — одна остановка таба, точки перебираются стрелками', () => {
    
    const points = Array.from({ length: 30 }, (_, i) => ({
      at: `2026-09-${String(i + 1).padStart(2, '0')}`,
      rating: 1480 + i,
      delta: 1,
    }));

    
    render(<RatingChart points={points} />);
    const chart = chartOf();

    
    expect(chart.querySelectorAll('[tabindex]')).toHaveLength(0);
    expect(tooltip()).toBeNull();
  });

  it('наведение мыши показывает день, рейтинг и шаг', () => {
    
    const points = [
      { at: '2026-09-13', rating: 1500, delta: 12 },
      { at: '2026-09-14', rating: 1488, delta: -12 },
    ];
    render(<RatingChart points={points} />);

    
    hoverPoint(points, 0);

    
    expect(tooltip()).toHaveTextContent('13.09');
    expect(tooltip()).toHaveTextContent('1500');
    expect(tooltip()).toHaveTextContent('+12');

    
    fireEvent.mouseLeave(chartOf());
    expect(tooltip()).toBeNull();
  });

  it('плашка соседней точки не открывается, а у краёв поджимается к карточке', () => {
    
    const points = [
      { at: '2026-09-13', rating: 1480, delta: -4 },
      { at: '2026-09-14', rating: 1520, delta: -8 },
    ];
    render(<RatingChart points={points} />);

    
    hoverPoint(points, 0);

    
    
    expect(tooltip()).toHaveTextContent('1480');
    expect(tooltip()).toHaveStyle({ left: '10%' });
    expect(chartOf().querySelector('circle.text-accent-text')).not.toBeNull();
    expect(tooltip()!.className).toContain('-translate-y-full');

    
    hoverPoint(points, 1);

    
    expect(tooltip()).toHaveTextContent('1520');
    expect(tooltip()).toHaveStyle({ left: '90%' });
    expect(tooltip()!.className).toContain('translate-y-2');
  });

  it('стрелки с клавиатуры открывают тот же тултип, Escape его закрывает', () => {
    
    const points = [
      { at: '2026-09-13', rating: 1500, delta: -8 },
      { at: '2026-09-14', rating: 1492, delta: 0 },
    ];
    render(<RatingChart points={points} />);
    const chart = chartOf();

    
    fireEvent.focus(chart);
    expect(tooltip()).toBeNull();

    
    fireEvent.keyDown(chart, { key: 'ArrowLeft' });
    expect(tooltip()).toHaveTextContent('14.09');
    expect(tooltip()).toHaveTextContent(STR.stats.pointFlat);

    
    fireEvent.keyDown(chart, { key: 'ArrowRight' });
    expect(tooltip()).toHaveTextContent('14.09');

    
    fireEvent.keyDown(chart, { key: 'Escape' });
    expect(tooltip()).toBeNull();

    
    fireEvent.keyDown(chart, { key: 'ArrowRight' });
    expect(tooltip()).toHaveTextContent('13.09');
    expect(tooltip()).toHaveTextContent('−8');

    
    fireEvent.keyDown(chart, { key: 'ArrowLeft' });
    expect(tooltip()).toHaveTextContent('13.09');

    
    fireEvent.keyDown(chart, { key: 'ArrowRight' });
    fireEvent.keyDown(chart, { key: 'ArrowRight' });
    expect(tooltip()).toHaveTextContent('14.09');

    
    fireEvent.keyDown(chart, { key: 'Escape' });
    expect(tooltip()).toBeNull();
  });

  it('нулевой шаг — «без изменений» тихим тоном, а без шага строки нет', () => {
    
    const points = [
      { at: '2026-09-13', rating: 1500, delta: 0 },
      { at: '2026-09-14', rating: 1504, delta: null },
    ];
    render(<RatingChart points={points} />);

    
    hoverPoint(points, 0);
    expect(within(tooltip()!).getByText(STR.stats.pointFlat)).toHaveClass('text-ink-3');

    
    hoverPoint(points, 1);
    expect(within(tooltip()!).queryByText(STR.stats.pointFlat)).toBeNull();
    expect(tooltip()).toHaveTextContent('1504');
  });

  it('подсказка о взаимодействии есть у основного графика и не дублируется у миниатюр', () => {
    
    const points = [{ at: '2026-09-14', rating: 1488, delta: 8 }];

    
    const { unmount } = render(<RatingChart points={points} />);

    
    expect(screen.getByText(STR.stats.chartHint)).toBeInTheDocument();

    
    unmount();
    render(<RatingChart points={points} hint={false} />);

    
    expect(screen.queryByText(STR.stats.chartHint)).toBeNull();
  });

  it('значение точки читается скринридером: живой регион повторяет словами', () => {
    
    const points = [
      { at: '2026-09-13', rating: 1500, delta: -8 },
      { at: '2026-09-14', rating: 1492, delta: 0 },
    ];
    const { container } = render(<RatingChart points={points} />);
    const live = container.querySelector('[aria-live="polite"]')!;

    
    expect(live).toBeEmptyDOMElement();

    
    hoverPoint(points, 0);

    
    expect(live).toHaveTextContent(chartPointLabel(points[0]!));
  });

  it('подпись точки говорит словами: день, рейтинг, шаг или «без изменений»', () => {
    
    expect(chartPointLabel({ at: '2026-09-14', rating: 1492, delta: 12 })).toBe(
      `14.09: ${STR.stats.pointRating} 1492, ${STR.stats.pointDelta} +12`,
    );
    expect(chartPointLabel({ at: '2026-09-14', rating: 1492, delta: 0 })).toContain(
      STR.stats.pointFlat,
    );
    expect(chartPointLabel({ at: '2026-09-14', rating: 1492, delta: null })).toContain(
      STR.stats.pointDeltaUnknown,
    );
  });
});
