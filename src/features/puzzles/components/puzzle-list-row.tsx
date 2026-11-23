import { CaretRight, type Icon as PhosphorIcon } from '@phosphor-icons/react';
import { Link } from 'wouter';
import { cn } from '@/lib/cn';


export function PuzzleListRow({
  href,
  label,
  metric,
  note,
  tone = 'neutral',
  icon: Icon,
}: {
  href: string;
  
  label: string;
  
  metric?: string;
  
  note?: string;
  
  tone?: 'neutral' | 'miss';
  
  icon?: PhosphorIcon;
}) {
  return (
    <li className="min-w-0">
      <Link
        href={href}
        aria-label={[label, metric, note].filter(Boolean).join(', ')}
        className="group flex min-h-14 items-center gap-3 rounded-lg px-3 py-2 transition-colors hover:bg-surface-2"
      >
        {Icon ? <Icon aria-hidden="true" className="size-4 shrink-0 text-accent-text" /> : null}
        
        <span className="min-w-0 flex-1 text-sm font-medium text-ink">{label}</span>
        <span className="flex shrink-0 flex-col items-end gap-0.5">
          {metric ? <span className="figure text-[15px] text-ink-2">{metric}</span> : null}
          {note ? (
            <span className={cn('text-[14px]', tone === 'miss' ? 'text-miss-text' : 'text-ink-3')}>
              {note}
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
