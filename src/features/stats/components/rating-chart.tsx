import { memo, useMemo } from 'react';
import type { DailyRatingChange } from '@/api/progress';
import { ratingDeltaSign, formatDelta } from '@/lib/rating-delta';
import { cn } from '@/lib/cn';
import { STR } from '@/ui/strings';
import {
  CHART_H,
  CHART_PAD_X,
  CHART_W,
  chartGeometry,
  nearestPointIndex,
  type ChartGeometry,
  type RatingPoint,
} from '@/features/stats/utils/chart-geometry';
import { shortDate } from '@/features/stats/utils/stats-utils';
import { useChartTooltip } from '@/features/stats/hooks/use-chart-tooltip';


export type { RatingPoint };


const DELTA_TONE_CLASS: Record<ReturnType<typeof ratingDeltaSign>, string> = {
  good: 'text-good-text',
  miss: 'text-miss-text',
  flat: 'text-ink-3',
};


export function chartPointLabel(point: RatingPoint): string {
  
  const delta =
    point.delta === null
      ? STR.stats.pointDeltaUnknown
      : point.delta === 0
        ? STR.stats.pointFlat
        : `${STR.stats.pointDelta} ${formatDelta(point.delta)}`;
  return `${shortDate(point.at)}: ${STR.stats.pointRating} ${Math.round(point.rating)}, ${delta}`;
}


const ChartCanvas = memo(function ChartCanvas({ geom }: { geom: ChartGeometry }) {
  return (
    <>
      
      {geom.grid.map((line) => (
        <line
          key={line.label + line.y}
          x1={CHART_PAD_X}
          x2={CHART_W - CHART_PAD_X}
          y1={line.y}
          y2={line.y}
          stroke="currentColor"
          strokeOpacity={0.08}
          strokeDasharray="3 4"
        />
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

      
      {geom.grid.map((line) => (
        <text
          key={`label-${line.label}-${line.y}`}
          x={CHART_PAD_X}
          y={line.y - 3}
          textAnchor="start"
          fontSize="7"
          fill="currentColor"
          stroke="var(--surface)"
          strokeWidth={2.5}
          paintOrder="stroke"
          
          
          className="font-mono text-ink-3"
        >
          {line.label}
        </text>
      ))}

      <circle
        cx={geom.last.x}
        cy={geom.last.y}
        r={3}
        fill="currentColor"
        className="text-accent-text"
      />
      <text
        x={geom.valueLabel.x}
        y={geom.last.y - 8}
        textAnchor={geom.valueLabel.anchor}
        fontSize="10"
        fontWeight={600}
        fill="currentColor"
        stroke="var(--surface)"
        strokeWidth={2.5}
        paintOrder="stroke"
        className="font-mono"
      >
        {Math.round(geom.last.point.rating)}
      </text>

      <text
        x={CHART_PAD_X}
        y={CHART_H - 2}
        fontSize="7"
        fill="currentColor"
        opacity={0.5}
        className="font-mono"
      >
        {shortDate(geom.first.point.at)}
      </text>
      <text
        x={CHART_W - CHART_PAD_X}
        y={CHART_H - 2}
        textAnchor="end"
        fontSize="7"
        fill="currentColor"
        opacity={0.5}
        className="font-mono"
      >
        {shortDate(geom.last.point.at)}
      </text>
    </>
  );
});


export const RatingChart = memo(function RatingChart({
  points,
  
  hint = true,
}: {
  points: RatingPoint[];
  hint?: boolean;
}) {
  const tooltip = useChartTooltip();
  const geom = useMemo(() => chartGeometry(points), [points]);
  if (!geom) return null;

  
  const active = tooltip.activeIndex === null ? null : geom.coords[tooltip.activeIndex]!;
  const show = (index: number) =>
    tooltip.show(Math.min(geom.coords.length - 1, Math.max(0, index)));

  return (
    <div className="flex w-full flex-col gap-2">
      {hint ? <p className="text-[15px] text-ink-2">{STR.stats.chartHint}</p> : null}

      <div className="relative">
        <svg
          viewBox={`0 0 ${CHART_W} ${CHART_H}`}
          role="group"
          aria-label={STR.stats.chartAria}
          tabIndex={0}
          className="h-auto w-full focus-visible:outline-offset-2"
          onMouseMove={(event) => {
            
            const rect = event.currentTarget.getBoundingClientRect();
            show(nearestPointIndex(geom, ((event.clientX - rect.left) / rect.width) * CHART_W));
          }}
          onMouseLeave={tooltip.hide}
          onKeyDown={(event) => {
            if (event.key === 'ArrowRight') {
              event.preventDefault();
              show((tooltip.activeIndex ?? -1) + 1);
            }
            if (event.key === 'ArrowLeft') {
              event.preventDefault();
              show((tooltip.activeIndex ?? geom.coords.length) - 1);
            }
            if (event.key === 'Escape') tooltip.hide();
          }}
        >
          <title>{STR.stats.chartAria}</title>
          <ChartCanvas geom={geom} />

          
          {active &&
          tooltip.activeIndex !== null &&
          tooltip.activeIndex < geom.coords.length - 1 ? (
            <circle
              cx={active.x}
              cy={active.y}
              r={3}
              fill="currentColor"
              className="text-accent-text"
            />
          ) : null}
        </svg>

        
        <p className="sr-only" aria-live="polite">
          {active ? chartPointLabel(active.point) : ''}
        </p>

        
        {active ? (
          <span
            data-chart-tooltip
            className={cn(
              'pointer-events-none absolute z-10 flex -translate-x-1/2 flex-col items-center rounded-md border border-border bg-surface-2 px-2 py-1 text-[14px] leading-tight text-ink shadow-[var(--shadow-2)]',
              active.y < CHART_H / 2 ? 'translate-y-2' : '-translate-y-full',
            )}
            style={{
              left: `${Math.min(90, Math.max(10, (active.x / CHART_W) * 100))}%`,
              top: `${(active.y / CHART_H) * 100}%`,
            }}
          >
            <span className="figure text-ink-3">{shortDate(active.point.at)}</span>
            <span className="figure font-semibold">{Math.round(active.point.rating)}</span>
            {active.point.delta === null ? null : (
              <span className={cn('figure', DELTA_TONE_CLASS[ratingDeltaSign(active.point.delta)])}>
                {active.point.delta === 0 ? STR.stats.pointFlat : formatDelta(active.point.delta)}
              </span>
            )}
          </span>
        ) : null}
      </div>
    </div>
  );
});


export function ratingPointsFrom(history: readonly DailyRatingChange[]): RatingPoint[] {
  return history
    .filter((h) => typeof h.ratingAfter === 'number')
    .map((h) => ({
      at: h.date,
      rating: h.ratingAfter,
      delta: typeof h.delta === 'number' ? h.delta : null,
    }))
    .sort((a, b) => a.at.localeCompare(b.at));
}
