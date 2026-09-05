import { Link } from 'wouter';
import { buttonVariants } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useAuth } from '@/features/auth/use-auth';
import { isOnboardingDone } from '@/features/onboarding/onboarding-status';
import { cn } from '@/lib/cn';
import { ROUTES } from '@/routes';
import { STR } from '@/ui/strings';

export function HomePage() {
  const { user } = useAuth();
  
  const showOnboardingPin = user?.tier === 'FREE' && !isOnboardingDone(user.id);

  return (
    <div className="flex flex-col gap-10">
      <section className="max-w-2xl">
        <p className="font-mono text-xs tracking-[0.22em] text-ink-faint uppercase">
          {STR.home.kicker}
        </p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">
          {STR.home.title}
        </h1>
        <p className="mt-3 text-base text-ink-muted">{STR.home.lead}</p>
      </section>

      {showOnboardingPin && (
        <Card className="border-dashed border-border-strong">
          <CardHeader>
            <CardTitle>{STR.home.onboardingPinTitle}</CardTitle>
            <CardDescription>{STR.home.onboardingPinText}</CardDescription>
          </CardHeader>
          <CardContent>
            <Link
              href={ROUTES.onboardingFree}
              className={cn(buttonVariants({ variant: 'default', size: 'sm' }))}
            >
              {STR.home.onboardingPinCta}
            </Link>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle>{STR.home.stubTitle}</CardTitle>
          <CardDescription>{STR.home.stubText}</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-3 rounded-md border border-dashed border-border-strong bg-surface-2/40 px-4 py-3">
            <span
              className="eval-bar h-8 w-1 shrink-0 rounded-full"
              aria-hidden="true"
            />
            <p className="text-sm text-ink-muted">{STR.home.evalNote}</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
