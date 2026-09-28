import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/lib/cn';
import { STR } from '@/ui/strings';
import { RADAR_MIN_AXES, RADAR_SIZE, type RadarGeometry, type RadarInput } from './radar-geometry';
import { usePuzzleRadar } from './use-puzzle-radar';


function RadarChart({ geometry }: { geometry: RadarGeometry }) {
  const center = RADAR_SIZE / 2;

  return (
    <svg
      viewBox={`0 0 ${RADAR_SIZE} ${RADAR_SIZE}`}
      role="img"
      aria-label={STR.stats.radarAria}
      className="h-auto w-full max-w-[320px] overflow-visible"
    >
      <title>{STR.stats.radarAria}</title>

      
      {geometry.rings.map((ring) => (
        <polygon key={ring} points={ring} fill="none" stroke="currentColor" strokeOpacity={0.08} />
      ))}
      {geometry.vertices.map((vertex) => (
        <line
          key={vertex.axis.label}
          x1={center}
          y1={center}
          x2={vertex.x}
          y2={vertex.y}
          stroke="currentColor"
          strokeOpacity={0.08}
        />
      ))}

      
      <polygon
        points={geometry.polygon}
        fill="currentColor"
        opacity={0.12}
        stroke="currentColor"
        strokeWidth={1.8}
        strokeLinejoin="round"
        className="text-accent"
      />

      
      {geometry.vertices.map((vertex) => (
        <g key={vertex.axis.label}>
          <circle cx={vertex.x} cy={vertex.y} r={2.5} fill="currentColor" className="text-accent" />
          <text
            x={vertex.labelX}
            y={vertex.labelY + vertex.dy}
            textAnchor={vertex.anchor}
            fontSize="9"
            fill="currentColor"
            className="text-ink"
          >
            {vertex.axis.label}
            <tspan dx="4" fill="currentColor" className="font-mono text-ink-2">
              {Math.round(vertex.axis.value)}
            </tspan>
          </text>
        </g>
      ))}
    </svg>
  );
}


function AxisChip({ axis, on, onToggle }: { axis: RadarInput; on: boolean; onToggle: () => void }) {
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={onToggle}
      className={cn(
        
        
        'inline-flex min-h-11 items-center rounded-md border px-3.5 text-sm font-medium transition-colors',
        
        
        on
          ? 'border-accent bg-accent text-accent-ink'
          : 'border-border-strong bg-surface-2 text-ink-2 hover:bg-surface-3 hover:text-ink',
      )}
    >
      {axis.label}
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
        <p role="status" className="text-sm text-ink-2">
          {STR.common.loading}
        </p>
      </CardContent>
    );
  }

  if (status === 'error') {
    return (
      <CardContent>
        <p role="alert" className="text-sm text-miss">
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
      <div role="group" aria-label={STR.stats.radarToggleLabel} className="flex flex-wrap gap-2">
        {axes.map((axis) => (
          <AxisChip
            key={axis.tag}
            axis={axis}
            on={!offTags.includes(axis.tag)}
            onToggle={() => toggle(axis.tag)}
          />
        ))}
      </div>

      
      {geometry ? (
        <RadarChart geometry={geometry} />
      ) : (
        <p className="text-sm text-ink-2">{STR.stats.radarNeedAxes}</p>
      )}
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
