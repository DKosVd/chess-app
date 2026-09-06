import type { Tier } from '@/api/auth';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useBilling } from '@/features/billing/use-billing';
import type { SubscriptionStatus } from '@/features/billing/billing-store';
import { STR } from '@/ui/strings';


function BillingHeader() {
  return (
    <div className="max-w-xl">
      <p className="font-mono text-xs tracking-[0.22em] text-ink-faint uppercase">
        {STR.billing.kicker}
      </p>
      <h1 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">
        {STR.billing.title}
      </h1>
      <p className="mt-2 text-sm text-ink-muted">{STR.billing.lead}</p>
    </div>
  );
}


function LiteFeatures() {
  return (
    <Card className="border-dashed border-border-strong">
      <CardHeader>
        <CardTitle className="text-base">{STR.billing.liteTitle}</CardTitle>
      </CardHeader>
      <CardContent>
        <ul className="flex flex-col gap-2.5 text-sm text-ink-muted">
          {STR.billing.liteFeatures.map((feature) => (
            <li key={feature} className="flex items-start gap-2">
              <span
                aria-hidden="true"
                className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary"
              />
              {feature}
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}


function CurrentPlan({
  tier,
  subscription,
  trialDaysLeft,
}: {
  tier: Tier;
  subscription: SubscriptionStatus;
  trialDaysLeft: number;
}) {
  const isPro = tier === 'PRO';
  const isTrial = !isPro && subscription === 'TRIALING';
  const planName = isPro ? STR.billing.planNames.PRO : STR.billing.planNames[tier];
  const statusTitle = isPro ? STR.billing.proTitle : STR.billing.statusTitles[subscription];
  const statusText = isPro ? STR.billing.proLead : STR.billing.statusTexts[subscription];

  return (
    <Card>
      <CardHeader className="flex-row items-center justify-between gap-2">
        <CardTitle className="text-base">{STR.billing.currentPlan}</CardTitle>
        {isTrial && (
          <span className="rounded-sm bg-primary/15 px-1.5 py-0.5 font-mono text-[10px] tracking-wider text-primary uppercase">
            {STR.billing.trialBadge}
          </span>
        )}
      </CardHeader>
      <CardContent className="flex flex-col gap-1.5">
        <p className="text-xl font-semibold text-ink">{planName}</p>
        <p className="text-sm text-ink-muted">
          <span className="font-medium text-ink">{statusTitle}</span> — {statusText}
        </p>
        {isTrial && (
          <p className="tabular mt-0.5 text-xs text-ink-faint">
            {trialDaysLeft} {STR.billing.trialDaysLeft}
          </p>
        )}
      </CardContent>
    </Card>
  );
}


function BillingBody() {
  const { user, subscription, trialDaysLeft, busy, error, startTrial, confirmLite } =
    useBilling();
  const tier: Tier = user?.tier ?? 'FREE';

  const isPro = tier === 'PRO';
  const showStart = !isPro && subscription === 'NONE';
  const showConfirm = !isPro && subscription === 'TRIALING';

  return (
    <div className="flex max-w-3xl flex-col items-start gap-4">
      <div className="grid w-full grid-cols-1 items-start gap-4 lg:grid-cols-[minmax(0,1fr)_300px]">
        <div className="flex w-full flex-col gap-3">
          <CurrentPlan tier={tier} subscription={subscription} trialDaysLeft={trialDaysLeft} />

          {error ? (
            <p
              role="alert"
              className="rounded-md border border-danger/30 bg-danger/10 px-3 py-2 text-sm text-danger"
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
                  ? STR.common.loading
                  : showConfirm
                    ? STR.billing.confirm
                    : STR.billing.startTrial}
              </Button>
              <p className="text-xs text-ink-faint">
                {showConfirm ? STR.billing.confirmLead : STR.billing.startTrialHint}
              </p>
            </div>
          ) : null}

          {isPro ? (
            <div className="flex flex-col gap-1.5 rounded-md border border-border-strong bg-success/10 px-3 py-2.5">
              <p className="text-sm font-medium text-success">{STR.billing.proTitle}</p>
              <p className="text-xs text-ink-muted">{STR.billing.proLead}</p>
            </div>
          ) : null}
        </div>

        <LiteFeatures />
      </div>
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
