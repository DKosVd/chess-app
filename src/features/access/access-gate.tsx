import { Lock } from 'lucide-react';
import { Link } from 'wouter';
import { buttonVariants } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { canAccess } from '@/features/access/access';
import { PLAN_COMPARISON } from '@/features/billing/plan-comparison';
import { cn } from '@/lib/cn';
import { ROUTES } from '@/routes';
import { STR } from '@/ui/strings';


export function AccessGate({ title }: { title: string }) {
  return (
    <div className="flex flex-col gap-6">
      <div className="max-w-xl">
        <h1 className="text-[26px] leading-tight font-semibold tracking-[-0.02em]">{title}</h1>
        <p className="mt-2 text-sm text-ink-2">{STR.access.lockText}</p>
      </div>

      <Card className="max-w-xl border-dashed border-border-strong">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Lock aria-hidden className="size-4 text-ink-2" />
            {STR.access.lockTitle}
          </CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
          <p className="text-sm font-medium text-ink">{STR.access.plansTitle}</p>
          
          <ul className="flex flex-col gap-1.5 text-sm text-ink-2">
            {PLAN_COMPARISON.filter(
              (row) => canAccess('LITE', row.feature) && !canAccess('FREE', row.feature),
            ).map((row) => (
              <li key={row.feature} className="flex gap-2">
                <span aria-hidden="true">·</span>
                {row.label}
              </li>
            ))}
          </ul>
          <Link
            href={ROUTES.billing}
            className={cn(buttonVariants({ size: 'sm' }), 'self-start font-medium')}
          >
            {STR.access.plansCta}
          </Link>
        </CardContent>
      </Card>
    </div>
  );
}
