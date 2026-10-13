import { Link } from 'wouter';
import { Button, buttonVariants } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/lib/cn';
import { ROUTES } from '@/routes';
import { STR } from '@/ui/strings';
import { courseHref } from '@/features/catalog/constants';




export function CourseNotFound() {
  return (
    <Card className="max-w-xl border-dashed border-border-strong">
      <CardHeader>
        
        <CardTitle as="h1">{STR.course.notFoundTitle}</CardTitle>
        <CardDescription>{STR.course.notFoundText}</CardDescription>
      </CardHeader>
      <CardContent>
        <Link
          href={ROUTES.catalog}
          className={cn(buttonVariants({ variant: 'default', size: 'sm' }))}
        >
          {STR.catalog.backToCatalog}
        </Link>
      </CardContent>
    </Card>
  );
}


export function CourseChapterNotFound({ courseId }: { courseId: string }) {
  return (
    <Card className="max-w-xl border-dashed border-border-strong">
      <CardHeader>
        <CardTitle as="h1">{STR.course.chapterNotFoundTitle}</CardTitle>
        <CardDescription>{STR.course.chapterNotFoundText}</CardDescription>
      </CardHeader>
      <CardContent>
        <Link
          href={courseHref(courseId)}
          className={cn(buttonVariants({ variant: 'default', size: 'sm' }))}
        >
          {STR.course.backToCourse}
        </Link>
      </CardContent>
    </Card>
  );
}


export function CoursePremiumGate() {
  return (
    <Card className="max-w-xl border-dashed border-border-strong">
      <CardHeader>
        <CardTitle as="h1">{STR.course.premiumGateTitle}</CardTitle>
        <CardDescription>{STR.course.premiumGateText}</CardDescription>
      </CardHeader>
      <CardContent>
        <Link
          href={ROUTES.billing}
          className={cn(buttonVariants({ variant: 'default', size: 'sm' }))}
        >
          {STR.course.premiumGateCta}
        </Link>
      </CardContent>
    </Card>
  );
}


export function CourseLoadError({ onRetry }: { onRetry: () => void }) {
  return (
    <div className="flex flex-col items-start gap-3">
      <p role="alert" className="text-sm text-miss-text">
        {STR.course.errorLoad}
      </p>
      <Button variant="outline" size="sm" type="button" onClick={onRetry}>
        {STR.common.retry}
      </Button>
    </div>
  );
}
