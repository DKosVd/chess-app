import { describe, expect, it } from 'vitest';
import {
  CHART_H,
  CHART_PAD_X,
  CHART_PAD_Y,
  CHART_W,
  chartGeometry,
  nearestPointIndex,
} from '@/features/stats/utils/chart-geometry';



const points = [
  { at: '2026-09-10', rating: 1480, delta: -4 },
  { at: '2026-09-11', rating: 1500, delta: 20 },
  { at: '2026-09-12', rating: 1520, delta: 20 },
];

describe('Статистика: геометрия графика', () => {
  it('без точек геометрии нет — рисовать нечего', () => {
    
    expect(chartGeometry([])).toBeNull();
  });

  it('масштаб растягивает серию на всю высоту и не липнет к рамке', () => {
    
    const geom = chartGeometry(points)!;

    
    const ys = geom.coords.map((c) => c.y);
    expect(Math.min(...ys)).toBeGreaterThanOrEqual(CHART_PAD_Y);
    expect(Math.max(...ys)).toBeLessThanOrEqual(CHART_H - CHART_PAD_Y);
    expect(ys[0]!).toBeGreaterThan(ys[1]!);
    expect(ys[1]!).toBeGreaterThan(ys[2]!);

    
    expect(geom.coords[0]!.x).toBeCloseTo(CHART_PAD_X);
    expect(geom.coords[2]!.x).toBeCloseTo(CHART_W - CHART_PAD_X);
    expect(geom.step).toBeCloseTo((CHART_W - 2 * CHART_PAD_X) / 2);
  });

  it('подписи сетки — реальные min, середина и max серии, а не края поля', () => {
    
    const geom = chartGeometry(points)!;

    
    expect(geom.grid.map((g) => g.label)).toEqual(['1520', '1500', '1480']);
    expect(geom.min).toBe(1480);
    expect(geom.max).toBe(1520);
    expect(geom.grid[0]!.y).toBeLessThan(geom.grid[2]!.y);
  });

  it('ровная линия не делится на ноль: диапазон нулевой, линия по центру', () => {
    
    const flat = [
      { at: '2026-09-10', rating: 1500, delta: 0 },
      { at: '2026-09-11', rating: 1500, delta: 0 },
    ];

    
    const geom = chartGeometry(flat)!;

    
    const ys = geom.coords.map((c) => c.y);
    expect(ys.every((y) => Number.isFinite(y))).toBe(true);
    expect(new Set(ys).size).toBe(1);
    expect(geom.grid.map((g) => g.label)).toEqual(['1500', '1500', '1500']);
  });

  it('подпись текущего значения не уезжает за правый край', () => {
    
    const points = [
      { at: '2026-09-10', rating: 1410, delta: -10 },
      { at: '2026-09-11', rating: 1520, delta: 110 },
    ];

    
    const geom = chartGeometry(points)!;

    
    expect(geom.valueLabel.anchor).toBe('end');
    expect(geom.valueLabel.x).toBe(CHART_W - CHART_PAD_X);

    
    const single = chartGeometry([{ at: '2026-09-11', rating: 1488, delta: 8 }])!;
    expect(single.valueLabel.anchor).toBe('middle');
    expect(single.valueLabel.x).toBeGreaterThan(0);
  });

  it('линия и заливка описаны путями по координатам точек', () => {
    
    const geom = chartGeometry(points)!;

    
    expect(geom.line.startsWith(`M${geom.first.x.toFixed(1)}`)).toBe(true);
    expect(geom.line.endsWith(`${geom.last.x.toFixed(1)} ${geom.last.y.toFixed(1)}`)).toBe(true);
    expect(geom.area.endsWith('Z')).toBe(true);
    expect(geom.last.point).toEqual(points[2]);
    expect(geom.first.point).toEqual(points[0]);
  });

  it('указатель находит ближайшую точку и не выходит за края серии', () => {
    
    const geom = chartGeometry(points)!;

    
    expect(nearestPointIndex(geom, geom.coords[0]!.x)).toBe(0);
    expect(nearestPointIndex(geom, geom.coords[1]!.x + 1)).toBe(1);
    expect(nearestPointIndex(geom, geom.coords[2]!.x)).toBe(2);

    
    expect(nearestPointIndex(geom, -100)).toBe(0);
    expect(nearestPointIndex(geom, CHART_W + 100)).toBe(2);
  });
});
