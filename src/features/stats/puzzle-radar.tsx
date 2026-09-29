import { SkeletonChips, SkeletonRadar, SkeletonStatus } from '@/components/skeletons';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/lib/cn';
import { STR } from '@/ui/strings';
import { RADAR_MIN_AXES, RADAR_SIZE, type RadarAxis, type RadarGeometry } from './radar-geometry';
import { usePuzzleRadar } from './use-puzzle-radar';


function RadarChart({ geometry }: { geometry: RadarGeometry }) {
  const center = RADAR_SIZE / 2;

  return (
    <svg
      data-shape="radar"
      viewBox={`0 0 ${RADAR_SIZE} ${RADAR_SIZE}`}
      role="img"
      aria-label={STR.stats.radarAria}
      className="mx-auto h-auto w-full max-w-[300px]"
    >
      <title>{STR.stats.radarAria}</title>

      
      {geometry.rings.map((ring) => (
        <polygon key={ring} points={ring} fill="none" stroke="currentColor" strokeOpacity={0.08} />
      ))}
      {geometry.spokes.map((spoke) => (
        <line
          key={spoke.color}
          x1={center}
          y1={center}
          x2={spoke.x}
          y2={spoke.y}
          stroke={spoke.color}
          strokeOpacity={0.35}
          strokeWidth={1.2}
        />
      ))}

      
      <polygon
        points={geometry.polygon}
        fill="currentColor"
        opacity={0.1}
        stroke="currentColor"
        strokeWidth={1.6}
        strokeLinejoin="round"
        className="text-accent-text"
      />

      
      {geometry.vertices.map((vertex) => (
        <circle
          key={vertex.axis.color}
          cx={vertex.x}
          cy={vertex.y}
          r={4}
          fill={vertex.axis.color}
          stroke="var(--surface)"
          strokeWidth={1.6}
        />
      ))}
    </svg>
  );
}


function AxisToggle({
  axis,
  on,
  onToggle,
}: {
  axis: RadarAxis;
  on: boolean;
  onToggle: () => void;
}) {
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={onToggle}
      
      
      
      className={cn(
        'inline-flex min-h-11 max-w-full items-center gap-2 rounded-md border bg-surface-2 px-3 text-sm transition-colors',
        on
          ? 'border-border-strong font-medium text-ink'
          : 'border-border text-ink-2 hover:border-border-strong hover:text-ink',
      )}
    >
      <span
        aria-hidden="true"
        style={{ backgroundColor: axis.color }}
        className={cn(
          'size-2.5 shrink-0 rounded-full transition-opacity',
          on ? 'opacity-100' : 'opacity-25',
        )}
      />
      
      <span className="truncate">{axis.label}</span>
      <span className="figure shrink-0 text-xs text-ink-2">{Math.round(axis.value)}</span>
    </button>
  );
}


function PuzzleRadarHeader() {
  return (
    <CardHeader>
      <CardTitle as="h2">{STR.stats.radarTitle}</CardTitle>
      <CardDescription>{STR.stats.radarLead}</CardDescription>
    </CardHeader>
  );
}


function PuzzleRadarBody() {
  const { status, axes, offTags, geometry, toggle } = usePuzzleRadar();

  if (status === 'loading') {
    return (
      <CardContent>
        <SkeletonStatus className="flex flex-col gap-4">
          <SkeletonRadar />
          <SkeletonChips count={4} />
        </SkeletonStatus>
      </CardContent>
    );
  }

  if (status === 'error') {
    return (
      <CardContent>
        <p role="alert" className="text-sm text-miss-text">
          {STR.stats.errorLoad}
        </p>
      </CardContent>
    );
  }

  if (axes.length < RADAR_MIN_AXES) {
    return (
      <CardContent>
        <p className="text-sm text-ink-2">{STR.stats.radarEmpty}</p>
      </CardContent>
    );
  }

  return (
    <CardContent className="flex flex-col gap-4">
      
      {geometry ? (
        <RadarChart geometry={geometry} />
      ) : (
        <p className="text-sm text-ink-2">{STR.stats.radarNeedAxes}</p>
      )}

      
      <div role="group" aria-label={STR.stats.radarToggleLabel} className="flex flex-wrap gap-2">
        {axes.map((axis) => (
          <AxisToggle
            key={axis.tag}
            axis={axis}
            on={!offTags.includes(axis.tag)}
            onToggle={() => toggle(axis.tag)}
          />
        ))}
      </div>
    </CardContent>
  );
}


export function PuzzleRadarCard() {
  return (
    <Card>
      <PuzzleRadarHeader />
      <PuzzleRadarBody />
    </Card>
  );
}
