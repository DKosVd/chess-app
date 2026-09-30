
export interface RatingPoint {
  at: string;
  rating: number;
  
  delta: number | null;
}




export const CHART_W = 320;
export const CHART_H = 120;
export const CHART_PAD_X = 8;
export const CHART_PAD_Y = 14;


export interface ChartCoord {
  x: number;
  y: number;
  point: RatingPoint;
}


export interface ChartGridLine {
  y: number;
  label: string;
}

export interface ChartGeometry {
  coords: ChartCoord[];
  
  valueLabel: { x: number; anchor: 'middle' | 'end' };
  
  line: string;
  
  area: string;
  last: ChartCoord;
  first: ChartCoord;
  
  grid: ChartGridLine[];
  
  min: number;
  
  max: number;
  
  step: number;
}


export function chartGeometry(points: readonly RatingPoint[]): ChartGeometry | null {
  if (points.length === 0) return null;

  const ratings = points.map((p) => p.rating);
  const min = Math.min(...ratings);
  const max = Math.max(...ratings);
  const span = max - min || 1;
  const lo = min - span * 0.18;
  const hi = max + span * 0.18;

  const step = (CHART_W - 2 * CHART_PAD_X) / Math.max(1, points.length - 1);
  const x = (i: number) => CHART_PAD_X + i * step;
  const y = (v: number) =>
    CHART_H - CHART_PAD_Y - ((v - lo) / (hi - lo)) * (CHART_H - 2 * CHART_PAD_Y);

  const coords: ChartCoord[] = points.map((point, i) => ({ x: x(i), y: y(point.rating), point }));
  const last = coords[coords.length - 1]!;
  const first = coords[0]!;
  const line = coords
    .map((c, i) => `${i === 0 ? 'M' : 'L'}${c.x.toFixed(1)} ${c.y.toFixed(1)}`)
    .join(' ');
  const area = `${line} L${last.x.toFixed(1)} ${CHART_H - CHART_PAD_Y} L${CHART_PAD_X} ${CHART_H - CHART_PAD_Y} Z`;

  const grid: ChartGridLine[] = [
    { y: y(max), label: String(Math.round(max)) },
    { y: y((max + min) / 2), label: String(Math.round((max + min) / 2)) },
    { y: y(min), label: String(Math.round(min)) },
  ];

  
  
  const valueAnchor: 'middle' | 'end' = last.x > CHART_W - 40 ? 'end' : 'middle';
  const valueLabel = {
    x: valueAnchor === 'end' ? CHART_W - CHART_PAD_X : Math.max(last.x, 14),
    anchor: valueAnchor,
  };

  return { coords, line, area, last, first, grid, min, max, step, valueLabel };
}


export function nearestPointIndex(geom: ChartGeometry, viewBoxX: number): number {
  const index = Math.round((viewBoxX - CHART_PAD_X) / geom.step);
  return Math.min(geom.coords.length - 1, Math.max(0, index));
}
