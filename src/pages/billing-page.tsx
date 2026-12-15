import { Check, Minus } from '@phosphor-icons/react';
import { memo } from 'react';
import type { Tier } from '@/api/auth';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { MINE_ROW } from '@/components/ui/list-row';
import { PageHeader } from '@/components/ui/page-header';
import {
  COMPARISON_TIERS,
  PLAN_COMPARISON,
  PLAN_CONDITIONS,
  PLAN_LIMITS_NOTE,
  type PlanCell,
} from '@/features/billing/utils/plan-comparison';
import { useBilling, type BillingViewStatus } from '@/features/billing/hooks/use-billing';
import { useCheckoutConsents } from '@/features/billing/hooks/use-checkout-consents';
import { CheckoutConsents } from '@/features/billing/components/checkout-consents';
import { PromoCodeCard } from '@/features/billing/components/promo-code-card';
import { SubscriptionPlans } from '@/features/billing/components/subscription-plans';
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


function PlanCellMark({
  cell,
  align = 'center',
}: {
  cell: PlanCell;
  
  align?: 'center' | 'end';
}) {
  if (cell === 'limits') {
    
    return (
      <span className="shrink-0 text-[15px] whitespace-nowrap text-ink-2">
        {STR.billing.cellLimits}
      </span>
    );
  }

  return (
    <span
      className={cn(
        'flex items-center gap-1.5',
        align === 'center' ? 'justify-center' : 'justify-end',
      )}
    >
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
  const lastRow = PLAN_COMPARISON.length - 1;

  return (
    <Card>
      <CardHeader>
        <CardTitle as="h2">{STR.billing.comparisonTitle}</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <div
          role="region"
          aria-label={STR.billing.comparisonCaption}
          tabIndex={0}
          className="hidden overflow-x-auto sm:block"
        >
          <table className="w-full border-separate border-spacing-0 text-[17px]">
            <caption className="sr-only">{STR.billing.comparisonCaption}</caption>
            
            <colgroup>
              <col className="w-[40%] sm:w-[46%]" />
              {COMPARISON_TIERS.map((plan) => (
                <col key={plan} className="w-[20%] sm:w-[18%]" />
              ))}
            </colgroup>
            <thead>
              <tr className="text-left">
                <th scope="col" className="pb-3 font-medium text-ink-3">
                  <span className="sr-only">{STR.billing.cellHeader}</span>
                </th>
                {COMPARISON_TIERS.map((plan) => {
                  const mine = plan === tier;
                  return (
                    <th
                      key={plan}
                      scope="col"
                      aria-current={mine ? 'true' : undefined}
                      className={cn(
                        'px-2 pb-3 text-center font-medium text-ink-2',
                        mine && 'rounded-t-lg bg-accent-soft pt-3 font-semibold text-ink',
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
                        {mine ? <span className="sr-only">{STR.billing.yourPlanAria}</span> : null}
                      </span>
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody>
              {PLAN_COMPARISON.map((row, index) => (
                <tr key={row.feature}>
                  <th
                    scope="row"
                    className="border-t border-border py-3 pr-4 text-left text-[17px] font-normal text-ink"
                  >
                    {row.label}
                  </th>
                  {COMPARISON_TIERS.map((plan) => {
                    const mine = plan === tier;
                    return (
                      <td
                        key={plan}
                        className={cn(
                          'border-t border-border px-2 py-3',
                          mine && 'bg-accent-soft',
                          mine && index === lastRow && 'rounded-b-lg',
                        )}
                      >
                        <PlanCellMark cell={row.cells[plan]} />
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <PlanComparisonList tier={tier} />

        
        {PLAN_LIMITS_NOTE ? <p className="text-[15px] text-ink-2">{PLAN_LIMITS_NOTE}</p> : null}
        <p className="text-[15px] text-ink-2">{STR.billing.proNote}</p>
      </CardContent>
    </Card>
  );
});


function PlanComparisonList({ tier }: { tier: Tier }) {
  return (
    <ul data-comparison-list className="flex flex-col gap-3 sm:hidden">
      {COMPARISON_TIERS.map((plan) => {
        const mine = plan === tier;
        return (
          <li
            key={plan}
            aria-current={mine ? 'true' : undefined}
            className={cn('rounded-lg p-3', mine ? MINE_ROW : 'bg-surface-2')}
          >
            <p className="flex flex-wrap items-center gap-x-2 text-[17px] font-semibold text-ink">
              {plan === 'PRO' ? (
                <Badge variant="premium" size="sm">
                  {STR.billing.planNames.PRO}
                </Badge>
              ) : (
                STR.billing.planNames[plan]
              )}
              {mine ? <span className="sr-only">{STR.billing.yourPlanAria}</span> : null}
            </p>
            <ul className="mt-2 flex flex-col">
              {PLAN_COMPARISON.map((row) => (
                <li
                  key={row.feature}
                  className="flex items-center justify-between gap-3 border-t border-border py-2 text-[17px] text-ink first:border-t-0 first:pt-0"
                >
                  <span className="min-w-0">{row.label}</span>
                  <PlanCellMark cell={row.cells[plan]} align="end" />
                </li>
              ))}
            </ul>
          </li>
        );
      })}
    </ul>
  );
}


function PlanConditions() {
  return (
    <div className="flex flex-col gap-2">
      <h2 className="text-[17px] font-semibold tracking-[-0.01em] text-ink">
        {STR.billing.conditions.title}
      </h2>
      <ul className="flex max-w-[68ch] flex-col gap-1.5 text-[15px] text-ink-2">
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
          <span className="rounded-full bg-accent-soft px-1.5 py-0.5 text-[13px] font-semibold text-accent-text">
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
          <p className="figure mt-0.5 text-[15px] text-ink-2">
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
  const consents = useCheckoutConsents();

  const showStart = !isPro && subscription === 'NONE';
  const showConfirm = !isPro && subscription === 'TRIALING';

  return (
    
    <div className="flex w-full flex-col gap-6">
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

          <PromoCodeCard />

          {showStart || showConfirm ? (
            <div className="flex flex-col items-start gap-3">
              <CheckoutConsents consents={consents} />
              <Button
                type="button"
                onClick={showConfirm ? confirmLite : startTrial}
                disabled={busy || !consents.ready}
              >
                {busy
                  ? STR.billing.applying
                  : showConfirm
                    ? STR.billing.confirm
                    : STR.billing.startTrial}
              </Button>
              
              <p className="text-[15px] text-ink-2">
                {showConfirm ? STR.billing.confirmLead : STR.billing.startTrialHint}
              </p>
            </div>
          ) : null}
        </div>

        
        <PlanConditions />
      </div>

      
      <SubscriptionPlans />

      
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
