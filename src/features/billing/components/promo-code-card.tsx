import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { usePromoCode } from '@/features/billing/hooks/use-promo-code';
import { STR } from '@/ui/strings';


export function PromoCodeCard() {
  const promo = usePromoCode();

  return (
    <Card>
      <CardHeader>
        <CardTitle as="h2">{STR.billing.promoTitle}</CardTitle>
        <CardDescription>{STR.billing.promoHint}</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="promo-code">{STR.billing.promoLabel}</Label>
          <div className="flex flex-wrap gap-2">
            <Input
              id="promo-code"
              value={promo.code}
              onChange={(event) => promo.setCode(event.target.value)}
              autoComplete="off"
              className="min-w-0 flex-1"
            />
            <Button
              type="button"
              variant="outline"
              disabled={promo.busy || !promo.code.trim()}
              onClick={() => void promo.validate()}
            >
              {STR.billing.promoCheck}
            </Button>
          </div>
        </div>

        {promo.quote?.valid ? (
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-good-edge bg-good-soft px-3 py-2">
            <p className="text-sm text-good-text">
              {promo.quote.days > 0
                ? `${STR.billing.promoDays} ${promo.quote.days}`
                : STR.billing.promoValid}
            </p>
            <Button
              type="button"
              size="sm"
              loading={promo.busy}
              onClick={() => void promo.redeem()}
            >
              {STR.billing.promoApply}
            </Button>
          </div>
        ) : null}

        {promo.message ? (
          <p role={promo.quote?.valid ? undefined : 'alert'} className="text-sm text-ink-2">
            {promo.message}
          </p>
        ) : null}
      </CardContent>
    </Card>
  );
}
