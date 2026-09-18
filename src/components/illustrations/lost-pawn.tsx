import { cn } from '@/lib/cn';
import { STR } from '@/ui/strings';
import { PawnShape } from './pieces';




const HOLE = { cx: 280, cy: 128, rx: 86, ry: 52, stroke: 24 } as const;

export function LostPawnIllustration({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 560 240"
      role="img"
      aria-label={STR.notFound.artAlt}
      className={cn('w-full font-ui text-ink', className)}
    >
      <defs>
        
        <clipPath id="lost-pawn-mouth">
          <ellipse
            cx={HOLE.cx}
            cy={HOLE.cy}
            rx={HOLE.rx - HOLE.stroke / 2}
            ry={HOLE.ry - HOLE.stroke / 2}
          />
        </clipPath>
      </defs>

      <g fontSize="170" fontWeight="700" textAnchor="middle">
        <text x="66" y="190">
          4
        </text>
        <text x="494" y="190">
          4
        </text>
      </g>

      
      <ellipse
        cx={HOLE.cx}
        cy={HOLE.cy}
        rx={HOLE.rx}
        ry={HOLE.ry}
        fill="none"
        stroke="currentColor"
        strokeWidth={HOLE.stroke}
      />

      
      <g clipPath="url(#lost-pawn-mouth)">
        <g transform="translate(280 210) rotate(-8) scale(1.25)">
          <PawnShape />
        </g>
      </g>

      
      <g className="stroke-ink-3" strokeWidth="5" strokeLinecap="round">
        <line x1="266" y1="38" x2="266" y2="58" />
        <line x1="240" y1="48" x2="240" y2="62" />
        <line x1="292" y1="48" x2="292" y2="62" />
      </g>
    </svg>
  );
}
