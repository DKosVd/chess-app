import { cn } from '@/lib/cn';
import { STR } from '@/ui/strings';
import { PawnShape, QueenShape } from './pieces';


export function BlockedPawnIllustration({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 560 260"
      role="img"
      aria-label={STR.forbidden.artAlt}
      className={cn('w-full font-ui text-ink', className)}
    >
      
      <line
        x1="64"
        y1="120"
        x2="496"
        y2="120"
        className="stroke-border"
        strokeWidth="3"
        strokeLinecap="round"
      />

      
      <path
        d="M 96 250 L 464 250 L 336 120 L 224 120 Z"
        className="fill-surface-3 stroke-border"
        strokeWidth="3"
        strokeLinejoin="round"
      />

      
      <g className="fill-ink-3">
        <rect x="268" y="230" width="24" height="9" rx="4" />
        <rect x="271" y="204" width="18" height="8" rx="4" />
        <rect x="274" y="176" width="13" height="7" rx="3" />
        <rect x="276" y="146" width="9" height="6" rx="3" />
      </g>

      
      <line
        x1="140"
        y1="208"
        x2="420"
        y2="208"
        className="stroke-miss error-art-stop"
        strokeWidth="7"
        strokeLinecap="round"
        opacity="0.5"
      />

      
      <g transform="translate(214 196) scale(0.85)">
        <g className="error-art-loom">
          <QueenShape />
        </g>
      </g>
      <g transform="translate(346 196) scale(0.85)">
        <g className="error-art-loom error-art-loom-late">
          <QueenShape />
        </g>
      </g>

      
      <ellipse cx="280" cy="250" rx="34" ry="7" className="fill-ink-3" opacity="0.3" />
      <g transform="translate(280 246) scale(0.66)">
        <g className="error-art-walk">
          <PawnShape />
        </g>
      </g>

      
      <g className="stroke-ink-3 error-art-dust" strokeWidth="6" strokeLinecap="round">
        <line x1="222" y1="242" x2="246" y2="246" />
        <line x1="338" y1="242" x2="314" y2="246" />
      </g>
    </svg>
  );
}
