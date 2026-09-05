import { Card, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { STR } from '@/ui/strings';

export function OnboardingPage() {
  return (
    <div className="mx-auto flex max-w-xl flex-col gap-8">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">
          {STR.onboarding.title}
        </h1>
        <p className="mt-1.5 text-sm text-ink-muted">{STR.onboarding.stubText}</p>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>{STR.onboarding.title}</CardTitle>
          <CardDescription>{STR.onboarding.stubText}</CardDescription>
        </CardHeader>
      </Card>
    </div>
  );
}
