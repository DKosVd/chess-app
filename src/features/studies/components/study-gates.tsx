import { Link } from 'wouter';
import { Button, buttonVariants } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ROUTES } from '@/routes';
import { STR } from '@/ui/strings';


export function StudyLoadError({ onRetry }: { onRetry: () => void }) {
  return (
    <Card className="flex max-w-xl flex-col items-start gap-3 p-5">
      <p role="alert" className="text-sm text-miss-text">
        {STR.studies.errors.loadStudy}
      </p>
      <Button type="button" variant="outline" size="sm" onClick={onRetry}>
        {STR.studies.errors.retry}
      </Button>
    </Card>
  );
}


export function StudyNotFound() {
  return (
    <Card className="flex max-w-xl flex-col items-start gap-3 p-5">
      <h1 className="text-[17px] font-semibold text-ink">{STR.studies.view.notFound}</h1>
      <p className="text-sm text-ink-2">{STR.studies.view.notFoundText}</p>
      <Link href={ROUTES.studies} className={buttonVariants({ variant: 'outline', size: 'sm' })}>
        {STR.studies.view.back}
      </Link>
    </Card>
  );
}
