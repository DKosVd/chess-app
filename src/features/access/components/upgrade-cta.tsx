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
    <span className="group-data-[state=collapsed]/sidebar:hidden">
      <Link
        href={ROUTES.billing}
        
        className={cn(
          buttonVariants({ variant: 'default' }),
          'h-10 w-full justify-center rounded-full text-[16px] font-semibold',
        )}
      >
        <span className="min-w-0 truncate">{STR.access.upgradeCta}</span>
      </Link>
    </span>
  );
}
