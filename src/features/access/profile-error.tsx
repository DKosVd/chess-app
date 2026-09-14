import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { STR } from '@/ui/strings';


export function ProfileError({ title, onRetry }: { title: string; onRetry: () => void }) {
  return (
    <div className="flex flex-col gap-6">
      <div className="max-w-xl">
        <p className="font-mono text-xs tracking-[0.22em] text-ink-faint uppercase">
          {STR.access.kicker}
        </p>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">{title}</h1>
      </div>

      <Card className="max-w-xl border-dashed border-border-strong">
        <CardHeader>
          <CardTitle className="text-base">{STR.access.errorTitle}</CardTitle>
          <CardDescription>{STR.access.errorText}</CardDescription>
        </CardHeader>
        <CardContent>
          <Button size="sm" onClick={onRetry}>
            {STR.access.errorCta}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
