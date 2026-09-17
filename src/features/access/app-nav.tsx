import { useEffect, useRef } from 'react';
import { Link, useLocation } from 'wouter';
import type { NavItem, NavMetrics } from '@/features/access/constants';
import { revealActiveNavItem } from '@/features/access/nav-scroll';
import { cn } from '@/lib/cn';
import { ROUTES } from '@/routes';
import { STR } from '@/ui/strings';


export function AppNav({
  items,
  metrics,
  compact = false,
  className,
}: {
  items: readonly NavItem[];
  metrics?: NavMetrics;
  
  compact?: boolean;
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
        const Icon = item.icon;

        return (
          <Link
            key={item.id}
            href={item.href}
            aria-current={isActive ? 'page' : undefined}
            title={metric ? `${item.label} — ${metric.title}: ${metric.value}` : undefined}
            className={cn(
              'flex shrink-0 items-center gap-2.5 rounded-md px-2.5 py-2 text-sm font-medium',
              'transition-colors',
              isActive ? 'bg-surface-3 text-ink' : 'text-ink-2 hover:bg-surface-2 hover:text-ink',
              compact && 'px-2.5 py-1.5',
            )}
          >
            <Icon aria-hidden="true" className="size-4 shrink-0" />
            <span className={cn('min-w-0 flex-1 truncate', compact && 'flex-none')}>
              {item.label}
            </span>
            
            {metric ? (
              <span
                aria-hidden="true"
                className={cn(
                  'figure rounded-full px-1.5 py-0.5 text-[11px] leading-none font-semibold',
                  isActive ? 'bg-surface text-ink' : 'bg-surface-3 text-ink-2',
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
