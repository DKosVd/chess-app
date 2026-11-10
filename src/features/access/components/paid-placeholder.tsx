import { Check, Lock } from '@phosphor-icons/react';
import { Link } from 'wouter';
import { buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/cn';
import { ROUTES } from '@/routes';
import { STR } from '@/ui/strings';
import { PAID_BENEFITS } from '@/features/access/utils/paid-benefits';




function PaidPlaceholderArea({
  className,
  titleAs: Title = 'h2',
}: {
  className?: string;
  
  titleAs?: 'h1' | 'h2';
}) {
  return (
    <div
      className={cn(
        'flex flex-col items-start gap-4 rounded-xl bg-surface p-5 shadow-[var(--shadow-1)] sm:items-center sm:text-center',
        className,
      )}
    >
      <span
        aria-hidden="true"
        className="grid size-10 place-items-center rounded-lg bg-surface-2 text-ink-2"
      >
        <Lock className="size-5" />
      </span>
      <div className="flex flex-col gap-1.5">
        <Title className="text-[17px] leading-tight font-semibold tracking-[-0.01em] text-ink">
          {STR.access.paidGateTitle}
        </Title>
        <p className="max-w-prose text-sm text-ink-2">{STR.access.paidAreaText}</p>
      </div>
      <ul className="flex flex-col gap-1.5 text-sm text-ink-2 sm:text-left">
        {PAID_BENEFITS.map((benefit) => (
          <li key={benefit} className="flex items-start gap-2">
            <Check aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-accent-text" />
            {benefit}
          </li>
        ))}
      </ul>
      <Link href={ROUTES.billing} className={cn(buttonVariants({ size: 'sm' }), 'font-medium')}>
        {STR.access.plansCta}
      </Link>
    </div>
  );
}


function PaidPlaceholderCard({ className }: { className?: string }) {
  return (
    <div className={cn('flex flex-wrap items-center gap-x-3 gap-y-2', className)}>
      <span
        aria-hidden="true"
        className="grid size-8 shrink-0 place-items-center rounded-md bg-surface-2 text-ink-2"
      >
        <Lock className="size-4" />
      </span>
      <p className="min-w-0 flex-1 text-sm text-ink-2">{STR.access.paidCardText}</p>
      <Link
        href={ROUTES.billing}
        className={cn(buttonVariants({ variant: 'outline', size: 'sm' }), 'font-medium')}
      >
        {STR.access.plansCta}
      </Link>
    </div>
  );
}


export function PaidPlaceholder({
  size = 'area',
  titleAs,
  className,
}: {
  size?: 'area' | 'card';
  
  titleAs?: 'h1' | 'h2';
  className?: string;
}) {
  return size === 'card' ? (
    <PaidPlaceholderCard className={className} />
  ) : (
    <PaidPlaceholderArea titleAs={titleAs} className={className} />
  );
}
