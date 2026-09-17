import { useEffect, useRef } from 'react';
import { Link, useLocation } from 'wouter';
import type { NavItem, NavMetrics } from '@/features/access/constants';
import { revealActiveNavItem } from '@/features/access/nav-scroll';
import { cn } from '@/lib/cn';
import { ROUTES } from '@/routes';
import { STR } from '@/ui/strings';

const METRIC_TONES = {
  ink: 'text-ink-3',
  pencil: 'text-pencil',
} as const;


export function AppNav({
  items,
  metrics,
  className,
}: {
  items: readonly NavItem[];
  metrics?: NavMetrics;
  className?: string;
}) {
  const [location] = useLocation();
  const navRef = useRef<HTMLElement>(null);
  
  
  const itemsKey = items.map((item) => item.id).join(' ');

  useEffect(() => {
    revealActiveNavItem(navRef.current);
  }, [location, itemsKey]);

  return (
    <nav ref={navRef} className={cn('flex', className)} aria-label={STR.nav.mainAria}>
      {items.map((item) => {
        const isActive =
          item.href === ROUTES.home ? location === item.href : location.startsWith(item.href);
        const metric = metrics?.[item.id];

        return (
          <Link
            key={item.id}
            href={item.href}
            aria-current={isActive ? 'page' : undefined}
            title={metric ? `${item.label} — ${metric.title}: ${metric.value}` : undefined}
            className={cn(
              'flex shrink-0 items-baseline justify-between gap-4 border-b border-rule px-2 py-1.5',
              'font-plate text-[0.9375rem] leading-tight font-bold transition-colors',
              isActive ? 'bg-ink text-paper' : 'text-ink hover:bg-paper-2',
            )}
          >
            <span>{item.label}</span>
            
            {metric ? (
              <span
                aria-hidden="true"
                className={cn(
                  'figure text-[0.8125rem] font-normal',
                  isActive ? 'text-paper' : METRIC_TONES[metric.tone ?? 'ink'],
                )}
              >
                {metric.value}
              </span>
            ) : null}
          </Link>
        );
      })}
    </nav>
  );
}
