import type { ReactNode } from 'react';
import { Link } from 'wouter';
import { buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/cn';
import { ROUTES } from '@/routes';
import { STR } from '@/ui/strings';


export function ErrorPageLink({
  href,
  variant = 'default',
  children,
}: {
  href: string;
  variant?: 'default' | 'ghost';
  children: ReactNode;
}) {
  return (
    <Link href={href} className={cn(buttonVariants({ variant }))}>
      {children}
    </Link>
  );
}


export function ErrorPage({
  title,
  text,
  art,
  actions,
}: {
  title: string;
  text: string;
  art: ReactNode;
  actions?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-start gap-8 py-8 lg:flex-row lg:items-center lg:gap-14 lg:py-16">
      <div className="flex max-w-xl flex-col gap-4">
        <h1 className="text-[28px] leading-tight font-semibold tracking-[-0.02em] text-ink">
          {title}
        </h1>
        <p className="text-[17px] text-ink-2">{text}</p>
        <div className="flex flex-wrap gap-3">
          {actions ?? (
            <>
              <ErrorPageLink href={ROUTES.home}>{STR.common.backHome}</ErrorPageLink>
              <ErrorPageLink href={ROUTES.trainingRoom} variant="ghost">
                {STR.common.toTraining}
              </ErrorPageLink>
            </>
          )}
        </div>
      </div>
      <div className="w-full max-w-[520px] lg:order-first lg:shrink-0">{art}</div>
    </div>
  );
}
