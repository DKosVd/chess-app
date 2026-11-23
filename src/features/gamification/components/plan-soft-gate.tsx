import { Lock } from '@phosphor-icons/react';
import { Link } from 'wouter';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/cn';
import { ROUTES } from '@/routes';
import { STR } from '@/ui/strings';


export function PlanSoftGate() {
  return (
    <Card className="flex flex-col" data-plan-soft-gate>
      <CardHeader className="gap-2">
        <span
          aria-hidden="true"
          className="grid size-9 place-items-center rounded-lg bg-surface-2 text-ink-2"
        >
          <Lock className="size-4" />
        </span>
        <CardTitle as="h2">{STR.gamification.plan.gate.title}</CardTitle>
        <p className="text-[15px] text-ink-2">{STR.gamification.plan.gate.body}</p>
      </CardHeader>
      <CardContent className="mt-auto flex flex-wrap gap-2">
        <Link
          href={ROUTES.billing}
          className={cn(buttonVariants({ variant: 'outline', size: 'sm' }))}
        >
          {STR.gamification.plan.gate.tariffs}
        </Link>
        <a href="#day-quests" className={cn(buttonVariants({ variant: 'ghost', size: 'sm' }))}>
          {STR.gamification.plan.gate.how}
        </a>
      </CardContent>
    </Card>
  );
}
