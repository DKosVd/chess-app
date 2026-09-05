import { Link } from 'wouter';
import { buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/cn';
import { ROUTES } from '@/routes';
import { STR } from '@/ui/strings';

export function NotFoundPage() {
  return (
    <div className="flex flex-col items-start gap-4 py-16">
      <p className="font-mono text-xs tracking-[0.22em] text-ink-faint uppercase">
        {STR.notFound.title}
      </p>
      <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
        {STR.notFound.text}
      </h1>
      <Link
        href={ROUTES.home}
        className={cn(buttonVariants({ variant: 'default', size: 'sm' }))}
      >
        {STR.notFound.backHome}
      </Link>
    </div>
  );
}
