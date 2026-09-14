import { Lock } from 'lucide-react';
import { Link } from 'wouter';
import { buttonVariants } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/lib/cn';
import { ROUTES } from '@/routes';
import { STR } from '@/ui/strings';


export function AccessGate({ title }: { title: string }) {
  return (
    <div className="flex flex-col gap-6">
      <div className="max-w-xl">
        <p className="font-mono text-xs tracking-[0.22em] text-ink-faint uppercase">
          {STR.access.kicker}
        </p>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">{title}</h1>
        <p className="mt-2 text-sm text-ink-muted">{STR.access.lockText}</p>
      </div>

      <Card className="max-w-xl border-dashed border-border-strong">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Lock aria-hidden className="size-4 text-ink-muted" />
            {STR.access.lockTitle}
          </CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
          <p className="text-sm font-medium text-ink">{STR.access.plansTitle}</p>
          <ul className="flex flex-col gap-1.5 text-sm text-ink-muted">
            {STR.billing.liteFeatures.map((feature) => (
              <li key={feature} className="flex gap-2">
                <span aria-hidden="true">·</span>
                {feature}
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
