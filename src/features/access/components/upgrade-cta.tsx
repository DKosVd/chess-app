import { Sparkle } from '@phosphor-icons/react';
import { Link } from 'wouter';
import { cn } from '@/lib/cn';
import { ROUTES } from '@/routes';
import { STR } from '@/ui/strings';
import { useAccess } from '@/features/access/hooks/use-access';


export function UpgradeCta() {
  const access = useAccess();

  
  if (!access.plan.tier || access.plan.isPro) return null;

  return (
    <Link
      href={ROUTES.billing}
      
      className={cn(
        'flex min-h-11 items-center gap-2 rounded-md px-1.5 py-1.5 text-[13px] font-medium transition-colors',
        'text-accent-text hover:bg-surface-2 hover:text-ink',
        'group-data-[state=collapsed]/sidebar:hidden',
      )}
    >
      <Sparkle aria-hidden="true" className="size-4 shrink-0" />
      <span className="min-w-0 flex-1 truncate">{STR.access.upgradeCta}</span>
    </Link>
  );
}
