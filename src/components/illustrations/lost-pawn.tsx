import { cn } from '@/lib/cn';
import { STR } from '@/ui/strings';
import { PawnShape } from './pieces';




const HULL = { cx: 280, cy: 116, rx: 86, ry: 52, stroke: 24 } as const;

const GROUND_Y = 214;

export function LostPawnIllustration({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 560 250"
      role="img"
      aria-label={STR.notFound.artAlt}
      className={cn('w-full font-ui text-ink', className)}
    >
      <defs>
        
        <clipPath id="lost-pawn-mouth">
          <ellipse
            cx={HULL.cx}
            cy={HULL.cy}
            rx={HULL.rx - HULL.stroke / 2}
            ry={HULL.ry - HULL.stroke / 2}
          />
        </clipPath>
      </defs>

      <line
        x1="40"
        y1={GROUND_Y}
        x2="520"
        y2={GROUND_Y}
        className="stroke-border-strong"
        strokeWidth="4"
        strokeLinecap="round"
      />

      
      <g className="fill-ink" fontSize="170" fontWeight="700" textAnchor="middle">
        <text x="66" y="190">
          4
        </text>
        <text x="494" y="190">
          4
        </text>
      </g>

      
      <path
        d="M 252 164 L 308 164 L 344 214 L 216 214 Z"
        className="error-art-beam"
        fill="currentColor"
        opacity="0.1"
      />

      
      <g clipPath="url(#lost-pawn-mouth)">
        <g className="error-art-suck">
          <g transform="translate(280 208) rotate(-8) scale(1.35)">
            <PawnShape />
          </g>
        </g>
      </g>

      
      
      <g className="error-art-saucer-arrive">
        <g className="error-art-saucer-hover">
          
          <path d="M 246 66 A 34 30 0 0 1 314 66 Z" fill="currentColor" />

          
          <ellipse
            cx={HULL.cx}
            cy={HULL.cy}
            rx={HULL.rx}
            ry={HULL.ry}
            fill="none"
            stroke="currentColor"
            strokeWidth={HULL.stroke}
          />

          
          <g className="fill-bg error-art-lights">
            <circle cx="252" cy="159" r="6" />
            <circle cx="280" cy="161" r="6" />
            <circle cx="308" cy="159" r="6" />
          </g>
        </g>
      </g>

      
      <g className="stroke-ink-3 error-art-trail" strokeWidth="5" strokeLinecap="round">
        <line x1="280" y1="4" x2="280" y2="20" />
        <line x1="244" y1="16" x2="244" y2="32" />
        <line x1="316" y1="16" x2="316" y2="32" />
      </g>

      
      <g className="stroke-ink-3 error-art-dust" strokeWidth="5" strokeLinecap="round">
        <line x1="146" y1="198" x2="174" y2="208" />
        <line x1="414" y1="198" x2="386" y2="208" />
      </g>
    </svg>
  );
}
