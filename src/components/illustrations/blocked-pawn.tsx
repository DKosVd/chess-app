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
        x1="40"
        y1="214"
        x2="520"
        y2="214"
        className="stroke-border-strong"
        strokeWidth="4"
        strokeLinecap="round"
      />

      
      <g className="stroke-ink-3" strokeWidth="6" strokeLinecap="round">
        <line x1="96" y1="150" x2="154" y2="150" />
        <line x1="82" y1="176" x2="146" y2="176" />
        <line x1="96" y1="202" x2="154" y2="202" />
      </g>

      <g transform="translate(196 208) rotate(10)">
        <PawnShape />
      </g>

      
      <g transform="translate(348 208)">
        <QueenShape />
      </g>
      <g transform="translate(460 208) scale(0.92)">
        <QueenShape />
      </g>

      
      <g className="stroke-miss" strokeWidth="7" strokeLinecap="round">
        <line x1="296" y1="132" x2="262" y2="116" />
        <line x1="294" y1="160" x2="252" y2="160" />
        <line x1="296" y1="188" x2="262" y2="204" />
      </g>
    </svg>
  );
}
