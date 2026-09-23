import { Link } from 'wouter';
import { buttonVariants } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Figure } from '@/components/ui/figure';
import { cn } from '@/lib/cn';
import { ROUTES } from '@/routes';
import { STR } from '@/ui/strings';


export function SummaryPanel({
  solved,
  total,
  skipped,
}: {
  solved: number;
  total: number;
  skipped: number;
}) {
  return (
    <Card className="max-w-lg">
      <CardHeader>
        <CardTitle>{STR.session.summaryTitle}</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-5">
        <div className="flex flex-wrap gap-x-8 gap-y-4">
          <Figure value={solved} label={STR.session.summarySolved} size="lg" tone="good" />
          <Figure value={skipped} label={STR.session.summarySkipped} size="lg" />
          <Figure value={total} label={STR.session.summaryPositions} size="lg" />
        </div>
        <div className="flex items-center gap-3">
          <Link href={ROUTES.home} className={cn(buttonVariants({ size: 'sm' }))}>
            {STR.session.backHome}
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}
