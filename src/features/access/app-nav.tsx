import { useEffect, useRef } from 'react';
import { Link, useLocation } from 'wouter';
import type { NavItem } from '@/features/access/constants';
import { revealActiveNavItem } from '@/features/access/nav-scroll';
import { cn } from '@/lib/cn';
import { ROUTES } from '@/routes';
import { STR } from '@/ui/strings';


export function AppNav({ items, className }: { items: readonly NavItem[]; className?: string }) {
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
        return (
          <Link
            key={item.id}
            href={item.href}
            aria-current={isActive ? 'page' : undefined}
            className={cn(
              'shrink-0 rounded-md px-3 py-2 text-sm font-medium transition-colors',
              isActive
                ? 'bg-surface-2 text-ink'
                : 'text-ink-muted hover:bg-surface-2/60 hover:text-ink',
            )}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
