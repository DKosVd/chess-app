import { CaretRight, type Icon as PhosphorIcon } from '@phosphor-icons/react';
import type { MouseEvent } from 'react';
import { Link } from 'wouter';
import { CARD_HOVER } from '@/components/ui/card';
import { STR } from '@/ui/strings';


export function PuzzleLeadRow({
  href,
  label,
  hint,
  rating,
  icon: Icon,
  marker,
  onClick,
}: {
  href: string;
  
  label: string;
  
  hint?: string;
  
  rating?: string | null;
  icon: PhosphorIcon;
  
  marker?: string;
  
  onClick?: (event: MouseEvent<HTMLAnchorElement>) => void;
}) {
  return (
    <li className="min-w-0">
      <Link
        href={href}
        data-entry={marker}
        onClick={onClick}
        aria-label={[
          label,
          rating ? `${STR.puzzles.cardRatingLabel}: ${rating}` : null,
          hint?.replace(/\.$/, ''),
        ]
          .filter(Boolean)
          .join(', ')}
        className={`group flex min-h-20 items-center gap-4 rounded-xl border border-border bg-surface px-4 py-3.5 ${CARD_HOVER}`}
      >
        <span
          aria-hidden="true"
          className="grid size-10 shrink-0 place-items-center rounded-lg bg-accent-soft text-accent-text"
        >
          <Icon className="size-5" />
        </span>
        
        <span className="flex min-w-0 flex-1 flex-col gap-1 sm:flex-row sm:items-center sm:gap-4">
          <span className="flex min-w-0 flex-col gap-0.5 sm:flex-1">
            
            <span className="text-[19px] leading-tight font-semibold tracking-[-0.01em] text-ink">
              {label}
            </span>
            
            {hint ? (
              <span className="hidden truncate text-[15px] text-ink-3 sm:block">{hint}</span>
            ) : null}
          </span>
          {rating ? (
            <span className="flex shrink-0 flex-col items-start gap-1 sm:items-end">
              <span className="figure text-[24px] leading-none font-semibold text-ink">
                {rating}
              </span>
              
              <span className="hidden text-[14px] text-ink-3 sm:block">
                {STR.puzzles.cardRatingLabel}
              </span>
            </span>
          ) : null}
        </span>
        <CaretRight
          aria-hidden="true"
          className="size-4 shrink-0 text-ink-3 transition-colors group-hover:text-ink-2"
        />
      </Link>
    </li>
  );
}
