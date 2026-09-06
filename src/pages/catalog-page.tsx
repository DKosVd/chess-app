import { Link } from 'wouter';
import { buttonVariants } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { RouteLoading } from '@/components/route-loading';
import { useAuthStore } from '@/features/auth/auth-store';
import { courseColorLabel, courseHref, courseKindLabel } from '@/features/catalog/constants';
import { useCatalogCourses, type CatalogCourseRow } from '@/features/catalog/use-catalog';
import { cn } from '@/lib/cn';
import { ROUTES } from '@/routes';
import { STR } from '@/ui/strings';


function CatalogHeader() {
  return (
    <div className="max-w-2xl">
      <p className="font-mono text-xs tracking-[0.22em] text-ink-faint uppercase">
        {STR.catalog.kicker}
      </p>
      <h1 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">
        {STR.catalog.title}
      </h1>
      <p className="mt-2 text-sm text-ink-muted">{STR.catalog.lead}</p>
    </div>
  );
}


function CourseCardItem({ course }: { course: CatalogCourseRow }) {
  const kindLabel = courseKindLabel(course.kind);
  const colorLabel = courseColorLabel(course.color);
  const percent = Math.round((course.trainedCount / course.variationCount) * 100);

  return (
    <Card className="flex flex-col">
      <CardHeader>
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-md border border-primary/30 bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary">
            {kindLabel}
          </span>
          <span className="text-xs text-ink-faint">{colorLabel}</span>
        </div>
        <CardTitle className="mt-2 text-lg">{course.title}</CardTitle>
        <CardDescription className="line-clamp-2">{course.description}</CardDescription>
      </CardHeader>
      <CardContent className="mt-auto flex flex-col gap-3">
        <p className="text-xs text-ink-faint">
          {course.authorName} · {course.estimatedMinutes} {STR.catalog.card.minutes} ·{' '}
          {course.variationCount} {STR.catalog.card.variations}
        </p>

        
        <div className="flex flex-col gap-1">
          <div className="flex items-center justify-between text-xs">
            <span className="text-ink-muted">{STR.catalog.card.trained}</span>
            <span className="tabular text-ink-faint">
              {course.trainedCount} / {course.variationCount}
            </span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-surface-2">
            <div
              className="h-full rounded-full bg-primary transition-all"
              style={{ width: `${percent}%` }}
            />
          </div>
        </div>

        <Link
          href={courseHref(course.id)}
          className={cn(buttonVariants({ variant: 'outline', size: 'sm' }), 'w-full')}
        >
          {STR.catalog.card.open}
        </Link>
      </CardContent>
    </Card>
  );
}


function CatalogBody() {
  const tier = useAuthStore((s) => s.user?.tier ?? null);
  const { courses, isLoading, isError } = useCatalogCourses();

  return (
    <div className="flex flex-col gap-4">
      <div className="max-w-2xl">
        <h2 className="text-lg font-semibold tracking-tight text-ink">
          {STR.catalog.coursesTitle}
        </h2>
        <p className="mt-1 text-sm text-ink-muted">{STR.catalog.coursesHint}</p>
      </div>

      {isLoading ? (
        <RouteLoading />
      ) : isError ? (
        <p role="alert" className="text-sm text-danger">
          {STR.catalog.errorLoad}
        </p>
      ) : courses.length === 0 ? (
        <p className="text-sm text-ink-muted">{STR.catalog.empty}</p>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {courses.map((course) => (
            <li key={course.id} className="min-w-0">
              <CourseCardItem course={course} />
            </li>
          ))}
        </ul>
      )}

      {tier === 'FREE' ? (
        <p className="max-w-2xl text-sm text-ink-faint">
          {STR.catalog.liteHint} 
          <Link
            href={ROUTES.billing}
            className="ml-1 font-medium text-primary underline-offset-2 hover:underline"
          >
            {STR.course.premiumGateCta}
          </Link>
        </p>
      ) : null}
    </div>
  );
}


export function CatalogPage() {
  return (
    <div className="flex flex-col gap-6 py-4 sm:py-6">
      <CatalogHeader />
      <CatalogBody />
    </div>
  );
}
