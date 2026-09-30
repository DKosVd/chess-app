import { memo } from 'react';
import type { Tier } from '@/api/auth';
import { Check, Minus } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { PageHeader } from '@/components/ui/page-header';
import {
  COMPARISON_TIERS,
  PLAN_COMPARISON,
  PLAN_CONDITIONS,
  PLAN_LIMITS_NOTE,
  type PlanCell,
} from '@/features/billing/plan-comparison';
import { useBilling, type BillingViewStatus } from '@/features/billing/use-billing';
import { cn } from '@/lib/cn';
import { pluralForm } from '@/lib/plural';
import { STR } from '@/ui/strings';


function BillingHeader() {
  return <PageHeader title={STR.billing.title} description={STR.billing.lead} />;
}


const CELL_LABEL: Record<Exclude<PlanCell, 'limits'>, string> = {
  yes: STR.billing.cellYes,
  no: STR.billing.cellNo,
};


function PlanCellMark({ cell }: { cell: PlanCell }) {
  if (cell === 'limits') {
    return <span className="text-[11px] text-ink-3">{STR.billing.cellLimits}</span>;
  }

  return (
    <span className="flex items-center justify-center gap-1.5">
      {cell === 'no' ? (
        <Minus aria-hidden="true" className="size-4 text-ink-3" />
      ) : (
        <Check
          aria-hidden="true"
          
          className="size-4 text-accent-text"
        />
      )}
      <span className="sr-only">{CELL_LABEL[cell]}</span>
    </span>
  );
}


const PlanComparisonTable = memo(function PlanComparisonTable({ tier }: { tier: Tier }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle as="h2">{STR.billing.comparisonTitle}</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        <div
          role="region"
          aria-label={STR.billing.comparisonCaption}
          tabIndex={0}
          className="overflow-x-auto"
        >
          <table className="w-full min-w-[22rem] text-sm">
            <caption className="sr-only">{STR.billing.comparisonCaption}</caption>
            <thead>
              <tr className="text-left text-[13px] text-ink-2">
                <th scope="col" className="pb-2 font-medium">
                  <span className="sr-only">{STR.billing.cellHeader}</span>
                </th>
                {COMPARISON_TIERS.map((plan) => (
                  <th
                    key={plan}
                    scope="col"
                    aria-current={plan === tier ? 'true' : undefined}
                    className={cn(
                      'pb-2 text-center font-semibold',
                      plan === 'LITE' && 'rounded-t-md bg-accent-soft',
                    )}
                  >
                    <span className="flex flex-wrap items-center justify-center gap-x-2">
                      {plan === 'PRO' ? (
                        <Badge variant="premium" size="sm">
                          {STR.billing.planNames.PRO}
                        </Badge>
                      ) : (
                        STR.billing.planNames[plan]
                      )}
                      {plan === tier ? (
                        <span className="text-[11px] font-medium text-accent-text">
                          {STR.billing.yourPlan}
                        </span>
                      ) : null}
                    </span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {PLAN_COMPARISON.map((row) => (
                <tr key={row.feature} className="border-t border-border">
                  <th scope="row" className="py-2 pr-3 text-left font-normal text-ink-2">
                    {row.label}
                  </th>
                  {COMPARISON_TIERS.map((plan) => (
                    <td key={plan} className={cn('py-2', plan === 'LITE' && 'bg-accent-soft')}>
                      <PlanCellMark cell={row.cells[plan]} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        
        {PLAN_LIMITS_NOTE ? <p className="text-[13px] text-ink-2">{PLAN_LIMITS_NOTE}</p> : null}
        <p className="text-[13px] text-ink-2">{STR.billing.proNote}</p>
      </CardContent>
    </Card>
  );
});


function PlanConditions() {
  return (
    <div className="flex flex-col gap-2">
      <h2 className="text-[15px] font-semibold tracking-[-0.01em] text-ink">
        {STR.billing.conditions.title}
      </h2>
      <ul className="flex max-w-[68ch] flex-col gap-1.5 text-[13px] text-ink-2">
        {PLAN_CONDITIONS.map((condition) => (
          <li key={condition} className="flex items-start gap-2">
            <span
              aria-hidden="true"
              className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-ink-3"
            />
            {condition}
          </li>
        ))}
      </ul>
    </div>
  );
}


function CurrentPlan({
  tier,
  isPro,
  subscription,
  trialDaysLeft,
}: {
  tier: Tier;
  isPro: boolean;
  subscription: BillingViewStatus;
  trialDaysLeft: number;
}) {
  const isTrial = !isPro && subscription === 'TRIALING';
  const planName = isPro ? STR.billing.planNames.PRO : STR.billing.planNames[tier];
  const statusTitle = isPro ? STR.billing.proTitle : STR.billing.statusTitles[subscription];
  const statusText = isPro ? STR.billing.proLead : STR.billing.statusTexts[subscription];

  return (
    <Card data-current-plan>
      <CardHeader className="flex-row items-center justify-between gap-2">
        <CardTitle as="h2">{STR.billing.currentPlan}</CardTitle>
        {isTrial && (
          <span className="rounded-full bg-accent-soft px-1.5 py-0.5 text-[11px] font-semibold text-accent-text">
            {STR.billing.trialBadge}
          </span>
        )}
      </CardHeader>
      <CardContent className="flex flex-col gap-1.5">
        <p className="text-xl font-semibold text-ink">{planName}</p>
        
        <p role="status" className="text-sm text-ink-2">
          <span className="font-medium text-ink">{statusTitle}</span> — {statusText}
        </p>
        {isTrial && (
          <p className="figure mt-0.5 text-[13px] text-ink-2">
            {trialDaysLeft} {pluralForm(trialDaysLeft, STR.billing.trialDaysLeft)}
          </p>
        )}
      </CardContent>
    </Card>
  );
}


function BillingBody() {
  const { tier, isPro, subscription, trialDaysLeft, busy, error, startTrial, confirmLite } =
    useBilling();

  const showStart = !isPro && subscription === 'NONE';
  const showConfirm = !isPro && subscription === 'TRIALING';

  return (
    <div className="flex w-full flex-col items-start gap-6">
      <div className="grid w-full grid-cols-1 items-start gap-4 lg:grid-cols-[minmax(0,1fr)_300px]">
        <div className="flex w-full flex-col gap-3">
          <CurrentPlan
            tier={tier}
            isPro={isPro}
            subscription={subscription}
            trialDaysLeft={trialDaysLeft}
          />

          {error ? (
            <p
              role="alert"
              className="rounded-md border border-miss-edge bg-miss-soft px-3 py-2 text-sm text-miss-text"
            >
              {error}
            </p>
          ) : null}

          {showStart || showConfirm ? (
            <div className="flex flex-col items-start gap-1.5">
              <Button
                type="button"
                onClick={showConfirm ? confirmLite : startTrial}
                disabled={busy}
              >
                {busy
                  ? STR.billing.applying
                  : showConfirm
                    ? STR.billing.confirm
                    : STR.billing.startTrial}
              </Button>
              
              <p className="text-[13px] text-ink-2">
                {showConfirm ? STR.billing.confirmLead : STR.billing.startTrialHint}
              </p>
            </div>
          ) : null}
        </div>

        
        <PlanConditions />
      </div>

      
      <PlanComparisonTable tier={tier} />
    </div>
  );
}


export function BillingPage() {
  return (
    <div className="flex flex-col gap-5">
      <BillingHeader />
      <BillingBody />
    </div>
  );
}
