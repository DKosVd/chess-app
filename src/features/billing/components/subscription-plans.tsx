import type { BillingPlan } from '@/api/billing';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useSubscriptionPlans } from '@/features/billing/hooks/use-subscription-plans';
import { fill } from '@/lib/fill';
import { formatRubles } from '@/lib/format-price';
import { STR } from '@/ui/strings';


function SubscriptionPlanCard({ plan }: { plan: BillingPlan }) {
  const price = formatRubles(plan.price);

  return (
    <Card className="flex w-full flex-col">
      <CardHeader>
        <CardTitle as="h3">
          {plan.tier === 'PRO' ? (
            <Badge variant="premium" size="sm">
              {plan.title}
            </Badge>
          ) : (
            plan.title
          )}
        </CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        {price ? (
          <p className="figure text-[24px] leading-none font-semibold text-ink">{price}</p>
        ) : null}
        <Button
          type="button"
          className="w-full"
          aria-label={fill(STR.billing.plans.buyAria, { plan: plan.title })}
        >
          {STR.billing.plans.buy}
        </Button>
      </CardContent>
    </Card>
  );
}

const PLANS_TITLE_ID = 'subscription-plans-title';


export function SubscriptionPlans() {
  const { plans, isLoading, isError, refetch } = useSubscriptionPlans();

  if (isLoading) {
    return (
      <section className="flex w-full flex-col gap-3">
        <h2 id={PLANS_TITLE_ID} className="text-[17px] font-semibold tracking-[-0.01em] text-ink">
          {STR.billing.plans.title}
        </h2>
        <p role="status" className="text-[15px] text-ink-2">
          {STR.billing.plans.loading}
        </p>
      </section>
    );
  }

  if (isError) {
    return (
      <section className="flex w-full flex-col items-start gap-3">
        <h2 id={PLANS_TITLE_ID} className="text-[17px] font-semibold tracking-[-0.01em] text-ink">
          {STR.billing.plans.title}
        </h2>
        <p
          role="alert"
          className="rounded-md border border-miss-edge bg-miss-soft px-3 py-2 text-sm text-miss-text"
        >
          {STR.billing.plans.error}
        </p>
        <Button type="button" size="sm" variant="outline" onClick={refetch}>
          {STR.billing.plans.retry}
        </Button>
      </section>
    );
  }

  
  if (plans.length === 0) return null;

  return (
    <section aria-labelledby={PLANS_TITLE_ID} className="flex w-full flex-col gap-3">
      <h2 id={PLANS_TITLE_ID} className="text-[17px] font-semibold tracking-[-0.01em] text-ink">
        {STR.billing.plans.title}
      </h2>
      <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {plans.map((plan) => (
          <li key={plan.tier} className="flex">
            <SubscriptionPlanCard plan={plan} />
          </li>
        ))}
      </ul>
    </section>
  );
}
