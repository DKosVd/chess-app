import { Sparkle } from '@phosphor-icons/react';
import { Link } from 'wouter';
import { buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/cn';
import { ROUTES } from '@/routes';
import { STR } from '@/ui/strings';
import { useAccess } from '@/features/access/hooks/use-access';


export function UpgradeCta() {
  const access = useAccess();

  
  if (!access.plan.tier || access.plan.isPro) return null;

  return (
    <span className="upgrade-cta-glow group-data-[state=collapsed]/sidebar:hidden">
      <Link
        href={ROUTES.billing}
        
        className={cn(
          buttonVariants({ variant: 'premium', size: 'sm' }),
          'w-full justify-center gap-1.5',
        )}
      >
        <Sparkle aria-hidden="true" className="size-4 shrink-0" />
        <span className="min-w-0 truncate">{STR.access.upgradeCta}</span>
      </Link>
    </span>
  );
}
