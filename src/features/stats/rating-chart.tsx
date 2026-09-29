import { useMemo } from 'react';
import { STR } from '@/ui/strings';
import { shortDate } from './stats-utils';


export interface RatingPoint {
  at: string;
  rating: number;
}


const W = 320;
const H = 120;
const PAD_X = 8;
const PAD_Y = 14;


export function RatingChart({ points }: { points: RatingPoint[] }) {
  const geom = useMemo(() => {
    if (points.length === 0) return null;
    const ratings = points.map((p) => p.rating);
    const rawMin = Math.min(...ratings);
    const rawMax = Math.max(...ratings);
    const span = rawMax - rawMin || 1;
    const lo = rawMin - span * 0.18;
    const hi = rawMax + span * 0.18;

    const x = (i: number) => PAD_X + (i * (W - 2 * PAD_X)) / Math.max(1, points.length - 1);
    const y = (v: number) => H - PAD_Y - ((v - lo) / (hi - lo)) * (H - 2 * PAD_Y);

    const coords = points.map((p, i) => ({ x: x(i), y: y(p.rating), p }));
    const line = coords
      .map((c, i) => `${i === 0 ? 'M' : 'L'}${c.x.toFixed(1)} ${c.y.toFixed(1)}`)
      .join(' ');
    const last = coords[coords.length - 1];
    const area = `${line} L${last.x.toFixed(1)} ${H - PAD_Y} L${PAD_X} ${H - PAD_Y} Z`;

    
    const grid = [hi, (hi + lo) / 2, lo].map((v) => ({
      y: y(v),
      label: String(Math.round(v)),
    }));

    return { coords, line, area, last, grid, first: coords[0], hi, lo };
  }, [points]);

  if (!geom) return null;

  
  return (
    <div data-shape="chart" className="flex w-full flex-col gap-2">
      <svg
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        aria-label={STR.stats.chartAria}
        className="h-auto w-full overflow-visible"
      >
        <title>{STR.stats.chartAria}</title>

        
        {geom.grid.map((g, i) => (
          <g key={i}>
            <line
              x1={PAD_X}
              x2={W - PAD_X}
              y1={g.y}
              y2={g.y}
              stroke="currentColor"
              strokeOpacity={0.08}
              strokeDasharray="3 4"
            />
            <text
              x={W - PAD_X}
              y={g.y - 3}
              textAnchor="end"
              fontSize="7"
              fill="currentColor"
              
              
              className="font-mono text-ink-3"
            >
              {g.label}
            </text>
          </g>
        ))}

        
        <path d={geom.area} fill="currentColor" opacity={0.06} />

        
        <path
          d={geom.line}
          fill="none"
          stroke="currentColor"
          strokeWidth={1.8}
          strokeLinecap="round"
          strokeLinejoin="round"
          className="text-accent-text"
        />

        
        <circle
          cx={geom.last.x}
          cy={geom.last.y}
          r={3}
          fill="currentColor"
          className="text-accent-text"
        />
        <text
          x={geom.last.x}
          y={geom.last.y - 8}
          textAnchor="middle"
          fontSize="10"
          fontWeight={600}
          fill="currentColor"
          className="font-mono"
        >
          {Math.round(geom.last.p.rating)}
        </text>

        
        <text
          x={PAD_X}
          y={H - 2}
          fontSize="7"
          fill="currentColor"
          opacity={0.5}
          className="font-mono"
        >
          {shortDate(geom.first.p.at)}
        </text>
        <text
          x={W - PAD_X}
          y={H - 2}
          textAnchor="end"
          fontSize="7"
          fill="currentColor"
          opacity={0.5}
          className="font-mono"
        >
          {shortDate(geom.last.p.at)}
        </text>
      </svg>
    </div>
  );
}


export function ratingPointsFrom(history: { date: string; ratingAfter?: number }[]): RatingPoint[] {
  return history
    .filter((h) => h.ratingAfter !== undefined)
    .map((h) => ({ at: h.date, rating: h.ratingAfter as number }))
    .sort((a, b) => (a.at < b.at ? -1 : 1));
}
