import { Link } from 'wouter';
import { Button, buttonVariants } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/lib/cn';
import { ROUTES } from '@/routes';
import { STR } from '@/ui/strings';


export function DrillNotice({
  text,
  onRetry,
  action,
}: {
  text: string;
  onRetry?: () => void;
  
  action?: { href: string; label: string };
}) {
  return (
    <Card className="max-w-lg">
      <CardHeader>
        <CardTitle>{STR.drills.title}</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col items-start gap-4">
        <p className="text-sm text-ink-2">{text}</p>
        <div className="flex items-center gap-3">
          {onRetry ? (
            <Button type="button" variant="outline" size="sm" onClick={onRetry}>
              {STR.common.retry}
            </Button>
          ) : null}
          {action ? (
            <Link
              href={action.href}
              className={cn(buttonVariants({ variant: 'outline', size: 'sm' }))}
            >
              {action.label}
            </Link>
          ) : null}
          <Link
            href={ROUTES.trainingRoom}
            className={cn(buttonVariants({ variant: 'ghost', size: 'sm' }))}
          >
            {STR.drills.back}
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}
