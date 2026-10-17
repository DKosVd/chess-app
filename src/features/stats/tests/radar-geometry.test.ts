import { describe, expect, it } from 'vitest';
import type { CategoryRating } from '@/api/profile';
import {
  RADAR_BASE_RADIUS,
  RADAR_COLORS,
  RADAR_INSET,
  RADAR_MAX_AXES,
  RADAR_SIZE,
  categoryRadarAxes,
  radarAxesOf,
  radarColorAt,
  radarGeometry,
  type RadarInput,
} from '@/features/stats/utils/radar-geometry';


function axesOf(...values: number[]): RadarInput[] {
  return values.map((value, index) => ({
    label: `ось ${index + 1}`,
    value,
    color: radarColorAt(index),
  }));
}

describe('Геометрия многогранника', () => {
  it('до трёх осей рисовать нечего', () => {
    
    expect(radarGeometry(axesOf(1500, 1520))).toBeNull();
    expect(radarGeometry([])).toBeNull();
    expect(radarGeometry(axesOf(1500, 1520, 1540))).not.toBeNull();
  });

  it('вершин столько же, сколько осей, а первая ось — сверху', () => {
    
    const geometry = radarGeometry(axesOf(1500, 1520, 1540, 1560));
    const center = RADAR_SIZE / 2;

    
    expect(geometry?.vertices).toHaveLength(4);
    expect(geometry?.vertices.map((vertex) => vertex.axis.value)).toEqual([1500, 1520, 1540, 1560]);
    expect(geometry?.vertices[0]?.x).toBeCloseTo(center, 1);
    expect(geometry?.vertices[0]?.y).toBeLessThan(center);
    
    expect(geometry?.vertices[2]?.y).toBeGreaterThan(center);
  });

  it('равные значения не схлопывают форму в точку', () => {
    
    const geometry = radarGeometry(axesOf(1500, 1500, 1500));

    
    expect(geometry?.hi).toBeGreaterThan(1500);
    expect(geometry?.lo).toBeLessThan(1500);
    const xs = geometry?.vertices.map((vertex) => vertex.x) ?? [];
    expect(new Set(xs).size).toBeGreaterThan(1);
  });

  it('масштаб нормируется по выбранным осям', () => {
    
    const geometry = radarGeometry(axesOf(1500, 1900, 1300));

    
    const center = RADAR_SIZE / 2;
    const distance = (index: number) => {
      const vertex = geometry?.vertices[index];
      return vertex ? Math.hypot(vertex.x - center, vertex.y - center) : 0;
    };
    expect(distance(1)).toBeGreaterThan(distance(0));
    expect(distance(0)).toBeGreaterThan(distance(2));
  });

  it('кольца сетки описаны и лежат внутри внешнего', () => {
    
    const geometry = radarGeometry(axesOf(1500, 1600, 1700));

    
    
    expect(geometry?.rings).toHaveLength(3);
    expect(new Set(geometry?.rings).size).toBe(3);
  });

  it('разница в 200 — мягкая впадина, а не провал к центру', () => {
    
    const geometry = radarGeometry(axesOf(1360, 1460, 1560));
    const center = RADAR_SIZE / 2;
    const radius = center - RADAR_INSET;
    const distance = (index: number) => {
      const vertex = geometry?.vertices[index];
      return vertex ? Math.hypot(vertex.x - center, vertex.y - center) / radius : 0;
    };

    
    expect(distance(0)).toBeGreaterThanOrEqual(RADAR_BASE_RADIUS);
    
    expect(distance(2) - distance(0)).toBeLessThan(0.5);
    
    expect(distance(2)).toBeGreaterThan(distance(1));
    expect(distance(1)).toBeGreaterThan(distance(0));
  });

  it('спицы стоят на тех же местах, что вершины, и несут цвет оси', () => {
    
    const geometry = radarGeometry(axesOf(1500, 1600, 1700));

    
    expect(geometry?.spokes).toHaveLength(3);
    expect(geometry?.spokes.map((spoke) => spoke.color)).toEqual([
      radarColorAt(0),
      radarColorAt(1),
      radarColorAt(2),
    ]);
    
    const center = RADAR_SIZE / 2;
    expect(geometry?.spokes[0]?.x).toBeCloseTo(center, 1);
    const spokeEnd = geometry?.spokes[0]?.y ?? 0;
    expect(spokeEnd).toBeLessThan(geometry?.vertices[0]?.y ?? 0);
  });

  it('многогранник описан точками всех вершин', () => {
    
    const geometry = radarGeometry(axesOf(1500, 1600, 1700));

    
    expect(geometry?.polygon.split(' ')).toHaveLength(3);
    expect(geometry?.polygon).toBe(
      geometry?.vertices.map((vertex) => `${vertex.x},${vertex.y}`).join(' '),
    );
  });
});

describe('Цвета осей', () => {
  it('цветов столько же, сколько осей рисуем: повторов на фигуре нет', () => {
    
    expect(RADAR_COLORS).toHaveLength(RADAR_MAX_AXES);
    expect(new Set(RADAR_COLORS).size).toBe(RADAR_MAX_AXES);
  });

  it('цвет выдаётся по месту оси и не зависит от набора выбранных', () => {
    
    expect(radarColorAt(0)).toBe(RADAR_COLORS[0]);
    expect(radarColorAt(RADAR_MAX_AXES - 1)).toBe(RADAR_COLORS[RADAR_MAX_AXES - 1]);
    
    expect(radarColorAt(RADAR_MAX_AXES)).toBe(RADAR_COLORS[0]);
  });
});

describe('Оси многогранника', () => {
  
  const nameOf = (_kind: string | null, tag: string) => tag.toUpperCase();

  it('берутся только мотивы с партиями и по убыванию партий', () => {
    
    const axes = radarAxesOf(
      [
        { kind: 'theme', tag: 'fork', rating: 1500, deviation: 100, volatility: 0.06, games: 3 },
        { kind: 'theme', tag: 'pin', rating: 1600, deviation: 90, volatility: 0.06, games: 9 },
        { kind: 'theme', tag: 'skewer', rating: 1400, deviation: 80, volatility: 0.06, games: 0 },
      ],
      nameOf,
    );

    
    expect(axes.map((axis) => axis.tag)).toEqual(['pin', 'fork']);
    expect(axes[0]?.label).toBe('PIN');
  });

  it('ось получает цвет по своему месту в списке', () => {
    
    const axes = radarAxesOf(
      [
        { kind: 'theme', tag: 'fork', rating: 1500, deviation: 100, volatility: 0.06, games: 3 },
        { kind: 'theme', tag: 'pin', rating: 1600, deviation: 90, volatility: 0.06, games: 9 },
      ],
      nameOf,
    );

    
    expect(axes.map((axis) => axis.color)).toEqual([radarColorAt(0), radarColorAt(1)]);
  });

  it('пустой профиль не даёт осей', () => {
    
    expect(radarAxesOf(undefined, nameOf)).toEqual([]);
  });

  it('осей не больше предела показа', () => {
    
    const many = Array.from({ length: RADAR_MAX_AXES + 3 }, (_, index) => ({
      kind: 'theme',
      tag: `theme-${index}`,
      rating: 1500 + index,
      deviation: 100,
      volatility: 0.06,
      games: 10 - index,
    }));

    
    expect(radarAxesOf(many, nameOf)).toHaveLength(RADAR_MAX_AXES);
  });
});

describe('Оси многогранника по типам задач', () => {
  
  const nameOf = (category: string) => category;

  
  const row = (category: string, rating: number, games = 5): CategoryRating => ({
    category,
    rating,
    deviation: 100,
    volatility: 0.06,
    games,
  });

  it('оси идут в порядке контракта, а значение — рейтинг типа из профиля', () => {
    
    const axes = categoryRadarAxes(
      [row('ENDGAME', 1420), row('TACTICS', 1560), row('DEFENSE', 1480)],
      nameOf,
    );

    
    expect(axes.map((axis) => axis.label)).toEqual(['TACTICS', 'DEFENSE', 'ENDGAME']);
    expect(axes.map((axis) => axis.value)).toEqual([1560, 1480, 1420]);
  });

  it('ось есть и без сыгранных партий: рейтинг типа показывается сразу', () => {
    
    const axes = categoryRadarAxes([row('TACTICS', 1500, 0), row('ENDGAME', 1500, 0)], nameOf);

    
    expect(axes.map((axis) => axis.value)).toEqual([1500, 1500]);
  });

  it('рейтинг без числа не даёт вершину на нуле', () => {
    
    const broken = { ...row('TACTICS', 1500), rating: null as unknown as number };

    
    expect(categoryRadarAxes([broken], nameOf)).toEqual([]);
  });

  it('тип сохраняет своё место и цвет, даже если соседние не рейтинговались', () => {
    
    const axes = categoryRadarAxes([row('ENDGAME', 1400), row('TACTICS', 1500)], nameOf);

    
    expect(axes.map((axis) => axis.color)).toEqual([radarColorAt(0), radarColorAt(4)]);
  });

  it('без снимка профиля осей нет', () => {
    
    expect(categoryRadarAxes(undefined, nameOf)).toEqual([]);
    expect(categoryRadarAxes([], nameOf)).toEqual([]);
  });
});

describe('Подписи осей многогранника', () => {
  it('подпись стоит у своего конца спицы, с просветом до линии', () => {
    
    const geometry = radarGeometry(axesOf(1500, 1520, 1540, 1560));
    const center = RADAR_SIZE / 2;
    const labels = geometry?.labels ?? [];

    
    
    
    expect(labels.map((label) => label.text)).toEqual(['ось 1', 'ось 2', 'ось 3', 'ось 4']);
    expect(labels.map((label) => label.value)).toEqual([1500, 1520, 1540, 1560]);
    
    expect(labels[0]?.x).toBeCloseTo(center, 1);
    expect(labels[0]?.y).toBeLessThan(center - (center - RADAR_INSET));
    expect(labels[2]?.y).toBeGreaterThan(center + (center - RADAR_INSET));
  });

  it('выравнивание и сдвиг выбирает сторона оси', () => {
    
    const labels = radarGeometry(axesOf(1500, 1520, 1540, 1560))?.labels ?? [];

    
    
    expect(labels.map((label) => label.anchor)).toEqual(['middle', 'start', 'middle', 'end']);
    expect(labels.map((label) => label.dy)).toEqual([-4, 4, 12, 4]);
  });

  it('подписей столько же, сколько осей — и на трёх, и на пяти', () => {
    expect(radarGeometry(axesOf(1500, 1520, 1540))?.labels).toHaveLength(3);
    expect(radarGeometry(axesOf(1500, 1520, 1540, 1560, 1580))?.labels).toHaveLength(5);
  });
});
