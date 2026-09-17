import { Link } from 'wouter';
import { buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/cn';
import { ROUTES } from '@/routes';
import { STR } from '@/ui/strings';

export function NotFoundPage() {
  return (
    <div className="flex flex-col items-start gap-4 py-16">
      <h1 className="text-[26px] leading-tight font-semibold tracking-[-0.02em] text-ink">
        {STR.notFound.title}
      </h1>
      <p className="max-w-[68ch] text-sm text-ink-2">{STR.notFound.text}</p>
      <Link href={ROUTES.home} className={cn(buttonVariants({ variant: 'secondary', size: 'sm' }))}>
        {STR.notFound.backHome}
      </Link>
    </div>
  );
}
