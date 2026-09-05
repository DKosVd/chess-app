import { Link, useLocation } from 'wouter';
import { useFeatureAccess } from '@/features/access/use-feature-access';
import { cn } from '@/lib/cn';
import { ROUTES } from '@/routes';
import { STR } from '@/ui/strings';


export function AppNav({ className }: { className?: string }) {
  const { navItems } = useFeatureAccess();
  const [location] = useLocation();

  return (
    <nav className={cn('flex', className)} aria-label={STR.nav.mainAria}>
      {navItems.map((item) => {
        const isActive =
          item.href === ROUTES.home
            ? location === item.href
            : location.startsWith(item.href);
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
