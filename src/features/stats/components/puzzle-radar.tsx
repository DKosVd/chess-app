import { LoadingArea } from '@/components/ui/loader';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { RadarAxisLine, RadarChart } from './radar-chart';
import { StatsError } from './stats-error';
import { cn } from '@/lib/cn';
import { STR } from '@/ui/strings';
import { RADAR_MIN_AXES, type RadarAxis } from '@/features/stats/utils/radar-geometry';
import { usePuzzleRadar } from '@/features/stats/hooks/use-puzzle-radar';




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
      <RadarAxisLine axis={axis} on={on} />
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
  const { status, axes, offTags, geometry, toggle, retry } = usePuzzleRadar();

  if (status === 'loading') {
    return (
      <CardContent>
        <LoadingArea />
      </CardContent>
    );
  }

  if (status === 'error') {
    return (
      <CardContent>
        <StatsError onRetry={retry} />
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
        <RadarChart geometry={geometry} ariaLabel={STR.stats.radarAria} />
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
