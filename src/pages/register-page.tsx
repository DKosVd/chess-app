import { Card, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { STR } from '@/ui/strings';

export function RegisterPage() {
  return (
    <div className="mx-auto flex max-w-md flex-col gap-8">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">
          {STR.auth.registerTitle}
        </h1>
        <p className="mt-1.5 text-sm text-ink-muted">{STR.auth.stubText}</p>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>{STR.auth.registerTitle}</CardTitle>
          <CardDescription>{STR.auth.stubText}</CardDescription>
        </CardHeader>
      </Card>
    </div>
  );
}
