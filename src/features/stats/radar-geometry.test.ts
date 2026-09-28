import { describe, expect, it } from 'vitest';
import {
  RADAR_MAX_AXES,
  RADAR_SIZE,
  radarAxesOf,
  radarGeometry,
  type RadarInput,
} from './radar-geometry';


function axesOf(...values: number[]): RadarInput[] {
  return values.map((value, index) => ({ label: `ось ${index + 1}`, value }));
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

    
    expect(geometry?.rings).toHaveLength(2);
    expect(geometry?.rings[0]).not.toEqual(geometry?.rings[1]);
  });

  it('подписи осей разведены по сторонам канвы', () => {
    
    const geometry = radarGeometry(axesOf(1500, 1600, 1700, 1800));
    const vertices = geometry?.vertices ?? [];
    const anchors = vertices.map((vertex) => vertex.anchor);

    
    expect(anchors).toEqual(['middle', 'start', 'middle', 'end']);
    const center = RADAR_SIZE / 2;
    const away = (x: number, y: number) => Math.hypot(x - center, y - center);
    expect(
      vertices.every((vertex) => away(vertex.labelX, vertex.labelY) > away(vertex.x, vertex.y)),
    ).toBe(true);
  });

  it('многогранник описан точками всех вершин', () => {
    
    const geometry = radarGeometry(axesOf(1500, 1600, 1700));

    
    expect(geometry?.polygon.split(' ')).toHaveLength(3);
    expect(geometry?.polygon).toBe(
      geometry?.vertices.map((vertex) => `${vertex.x},${vertex.y}`).join(' '),
    );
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
