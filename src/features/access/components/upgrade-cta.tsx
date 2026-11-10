import { Sparkle } from '@phosphor-icons/react';
import { Link } from 'wouter';
import { buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/cn';
import { ROUTES } from '@/routes';
import { STR } from '@/ui/strings';
import { useAccess } from '@/features/access/hooks/use-access';


type UpgradeCtaProps = {
  
  size?: 'sm' | 'lg';
};

export function UpgradeCta({ size = 'sm' }: UpgradeCtaProps = {}) {
  const access = useAccess();

  
  if (!access.plan.tier || access.plan.isPro) return null;

  return (
    <span
      className={cn(
        'upgrade-cta-glow',
        
        
        size === 'sm' && 'group-data-[state=collapsed]/sidebar:hidden',
      )}
    >
      <Link
        href={ROUTES.billing}
        
        className={cn(
          buttonVariants({ variant: 'premium', size }),
          'w-full justify-center',
          size === 'lg' ? 'gap-2 text-[15px] shadow-[var(--shadow-2)]' : 'gap-1.5',
        )}
      >
        <Sparkle
          aria-hidden="true"
          className={cn('shrink-0', size === 'lg' ? 'size-5' : 'size-4')}
        />
        <span className="min-w-0 truncate">{STR.access.upgradeCta}</span>
      </Link>
    </span>
  );
}
