import type { ReactNode } from 'react';
import { Link } from 'wouter';
import { buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/cn';
import { ROUTES } from '@/routes';
import { STR } from '@/ui/strings';


export function ErrorPage({ title, text, art }: { title: string; text: string; art: ReactNode }) {
  return (
    <div className="flex flex-col items-start gap-8 py-8 lg:flex-row lg:items-center lg:gap-14 lg:py-16">
      <div className="w-full max-w-[520px] lg:shrink-0">{art}</div>
      <div className="flex max-w-xl flex-col gap-4">
        <h1 className="text-[26px] leading-tight font-semibold tracking-[-0.02em] text-ink">
          {title}
        </h1>
        <p className="text-sm text-ink-2">{text}</p>
        <div className="flex flex-wrap gap-3">
          <Link href={ROUTES.home} className={cn(buttonVariants({ size: 'sm' }))}>
            {STR.common.backHome}
          </Link>
          <Link
            href={ROUTES.trainingRoom}
            className={cn(buttonVariants({ variant: 'ghost', size: 'sm' }))}
          >
            {STR.common.toTraining}
          </Link>
        </div>
      </div>
    </div>
  );
}
