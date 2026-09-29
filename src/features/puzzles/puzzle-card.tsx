import { ChevronRight } from 'lucide-react';
import { Link } from 'wouter';
import { STR } from '@/ui/strings';


export function PuzzleCard({
  href,
  label,
  hint,
  badge,
  rating,
}: {
  href: string;
  
  label: string;
  
  hint?: string;
  
  badge?: string;
  
  rating?: string | null;
}) {
  return (
    <li className="min-w-0">
      <Link
        href={href}
        
        aria-label={[
          label,
          badge,
          rating ? `${STR.puzzles.cardRatingLabel}: ${rating}` : null,
          hint?.replace(/\.$/, ''),
        ]
          .filter(Boolean)
          .join(', ')}
        className="group flex h-full min-w-0 flex-col overflow-hidden rounded-lg border border-border bg-surface shadow-[var(--shadow-1)] transition-colors hover:border-border-strong hover:bg-surface-2 focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-inset focus-visible:outline-none"
      >
        <span aria-hidden="true" className="h-14 w-full border-b border-border bg-surface-2" />
        <span className="flex min-w-0 flex-1 flex-col gap-2 p-3.5">
          <span className="text-[15px] leading-tight font-semibold tracking-[-0.01em] text-ink">
            {label}
          </span>
          {rating ? (
            <span className="figure text-[13px] text-ink-2">
              {STR.puzzles.cardRatingLabel}: <span className="text-ink">{rating}</span>
            </span>
          ) : null}
          <span className="flex min-w-0 items-center justify-between gap-2">
            {hint ? <span className="min-w-0 flex-1 text-[13px] text-ink-3">{hint}</span> : null}
            {badge ? (
              <span className="figure shrink-0 rounded-full bg-surface-3 px-2 py-0.5 text-[12px] font-medium text-ink-2">
                {badge}
              </span>
            ) : null}
            <ChevronRight
              aria-hidden="true"
              className="size-4 shrink-0 text-ink-3 transition-colors group-hover:text-ink-2"
            />
          </span>
        </span>
      </Link>
    </li>
  );
}
