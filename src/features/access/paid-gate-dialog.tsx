import { Check, Lock } from 'lucide-react';
import { Link } from 'wouter';
import { buttonVariants } from '@/components/ui/button';
import { Dialog, DialogClose, DialogContent, DialogTitle } from '@/components/ui/dialog';
import { PLAN_COMPARISON } from '@/features/billing/plan-comparison';
import { cn } from '@/lib/cn';
import { ROUTES } from '@/routes';
import { STR } from '@/ui/strings';
import { canAccess } from './access';
import { usePaidGateStore } from './paid-gate-store';


function PaidGateHeader() {
  return (
    <div className="flex flex-col items-center gap-1.5">
      <span
        aria-hidden="true"
        className="grid size-10 place-items-center rounded-lg bg-surface-2 text-ink-2"
      >
        <Lock className="size-5" />
      </span>
      
      <DialogTitle className="text-[17px] leading-tight font-semibold tracking-[-0.01em] text-ink">
        {STR.access.paidGateTitle}
      </DialogTitle>
    </div>
  );
}


function PaidGateActions({ onClose }: { onClose: () => void }) {
  return (
    <div className="flex flex-col items-stretch gap-2 sm:flex-row sm:justify-center">
      
      <Link
        href={ROUTES.billing}
        onClick={onClose}
        className={cn(buttonVariants({ size: 'sm' }), 'font-medium')}
      >
        {STR.access.plansCta}
      </Link>
      <DialogClose>
        <button
          type="button"
          className="w-full rounded-md px-4 py-2 text-sm text-ink-2 transition-colors hover:bg-surface-2 hover:text-ink sm:w-auto"
        >
          {STR.access.paidGateClose}
        </button>
      </DialogClose>
    </div>
  );
}


function PaidGateBody() {
  const feature = usePaidGateStore((state) => state.feature);
  const close = usePaidGateStore((state) => state.close);

  return (
    <Dialog open={feature !== null} onOpenChange={(next) => (next ? undefined : close())}>
      
      <DialogContent
        overlay="soft"
        layer="viewport"
        className="w-full max-w-sm items-stretch gap-4 p-5"
      >
        <PaidGateHeader />
        <p className="text-center text-sm text-ink-2">{STR.access.paidGateText}</p>
        <ul className="flex flex-col gap-1.5 text-sm text-ink-2">
          {PLAN_COMPARISON.filter(
            (row) => canAccess('LITE', row.feature) && !canAccess('FREE', row.feature),
          ).map((row) => (
            <li key={row.feature} className="flex items-start gap-2">
              <Check aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-accent-text" />
              {row.label}
            </li>
          ))}
        </ul>
        <PaidGateActions onClose={close} />
      </DialogContent>
    </Dialog>
  );
}


export function PaidGateDialog() {
  return <PaidGateBody />;
}
