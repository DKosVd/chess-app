import { cn } from '@/lib/cn';
import {
  RADAR_SIZE,
  type RadarGeometry,
  type RadarInput,
} from '@/features/stats/utils/radar-geometry';


const RADAR_LABEL_PAD_X = 64;
const RADAR_LABEL_PAD_Y = 18;

const RADAR_LABEL_LINE = 15;


export function RadarChart({
  geometry,
  ariaLabel,
  labels = false,
  className,
}: {
  geometry: RadarGeometry;
  
  ariaLabel: string;
  
  labels?: boolean;
  className?: string;
}) {
  const center = RADAR_SIZE / 2;
  
  const viewBox = labels
    ? `${-RADAR_LABEL_PAD_X} ${-RADAR_LABEL_PAD_Y} ${RADAR_SIZE + RADAR_LABEL_PAD_X * 2} ${RADAR_SIZE + RADAR_LABEL_PAD_Y * 2}`
    : `0 0 ${RADAR_SIZE} ${RADAR_SIZE}`;

  return (
    <svg
      viewBox={viewBox}
      role="img"
      aria-label={ariaLabel}
      className={cn('mx-auto h-auto w-full max-w-[300px]', className)}
    >
      <title>{ariaLabel}</title>

      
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

      
      {labels
        ? geometry.labels.map((label) => (
            <text
              key={label.text}
              x={label.x}
              y={label.y}
              dy={label.dy}
              textAnchor={label.anchor}
              fontSize={13}
              fill="currentColor"
              
              className="text-ink-2 font-semibold"
            >
              {label.text}
              {label.anchor === 'middle' ? (
                <tspan> {Math.round(label.value)}</tspan>
              ) : (
                <tspan x={label.x} dy={RADAR_LABEL_LINE}>
                  {Math.round(label.value)}
                </tspan>
              )}
            </text>
          ))
        : null}
    </svg>
  );
}


export function RadarAxisLine({ axis, on = true }: { axis: RadarInput; on?: boolean }) {
  return (
    <>
      <span
        aria-hidden="true"
        style={{ backgroundColor: axis.color }}
        className={cn(
          'size-2.5 shrink-0 rounded-full transition-opacity',
          on ? 'opacity-100' : 'opacity-25',
        )}
      />
      
      <span className={cn('min-w-0 flex-1 truncate', !on && 'text-ink-2')}>{axis.label}</span>
      <span className="figure shrink-0 text-xs text-ink-2">{Math.round(axis.value)}</span>
    </>
  );
}
