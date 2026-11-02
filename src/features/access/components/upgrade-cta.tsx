import { ArrowRight, Sparkle } from '@phosphor-icons/react';
import { Link } from 'wouter';
import { buttonVariants } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/cn';
import { ROUTES } from '@/routes';
import { STR } from '@/ui/strings';
import { useAccess } from '@/features/access/hooks/use-access';


export function UpgradeCta({ layout }: { layout: 'row' | 'card' | 'pill' }) {
  const access = useAccess();

  
  if (!access.plan.tier || access.plan.isPro) return null;

  if (layout === 'pill') {
    
    return (
      <Link
        href={ROUTES.billing}
        className={cn(buttonVariants({ variant: 'outline', size: 'sm' }), 'shrink-0 gap-1.5')}
      >
        <Sparkle aria-hidden="true" className="size-4 shrink-0 text-gold-text" />
        {STR.access.upgradeCta}
      </Link>
    );
  }

  if (layout === 'row') {
    return (
      <Link
        href={ROUTES.billing}
        
        className="flex min-h-11 items-center gap-2 rounded-md px-1.5 py-1.5 text-[13px] text-ink-2 transition-colors group-data-[state=collapsed]/sidebar:hidden hover:bg-surface-2 hover:text-ink"
      >
        <Sparkle aria-hidden="true" className="size-4 shrink-0 text-accent-text" />
        <span className="min-w-0 flex-1 truncate">{STR.access.upgradeCta}</span>
        <ArrowRight aria-hidden="true" className="size-3.5 shrink-0 text-ink-3" />
      </Link>
    );
  }

  return (
    
    <Card className="border-gold-edge bg-gold-soft">
      <CardContent className="flex flex-col gap-3 pt-5">
        <div className="flex min-w-0 flex-col gap-1">
          <p className="flex items-center gap-2 text-[15px] leading-tight font-semibold tracking-[-0.01em] text-ink">
            <Sparkle aria-hidden="true" className="size-4 shrink-0 text-gold-text" />
            {STR.access.plansTitle}
          </p>
          <p className="text-[13px] text-ink-2">{STR.access.plansText}</p>
        </div>
        <Link href={ROUTES.billing} className={cn(buttonVariants({ size: 'sm' }), 'self-start')}>
          {STR.access.upgradeCta}
        </Link>
      </CardContent>
    </Card>
  );
}
