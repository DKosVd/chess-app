import { Link } from 'wouter';
import { Button, buttonVariants } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { RouteLoading } from '@/components/route-loading';
import type { Idea, MasterGameSummary } from '@/api/catalog';
import { useAuthStore } from '@/features/auth/auth-store';
import { courseColorLabel, courseHref, courseKindLabel } from '@/features/catalog/constants';
import { useCatalogCourses, type CatalogCourseRow } from '@/features/catalog/use-catalog';
import {
  useCatalogTab,
  useGamesSection,
  useIdeasSection,
  type CatalogTabId,
} from '@/features/catalog/use-catalog-sections';
import { TreeViewer } from '@/features/catalog/tree-viewer';
import { formatIdeaDate } from '@/features/catalog/use-catalog-ideas';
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


const CATALOG_TABS: { id: CatalogTabId; label: string }[] = [
  { id: 'courses', label: STR.catalog.coursesTitle },
  { id: 'ideas', label: STR.catalog.ideasTitle },
  { id: 'games', label: STR.catalog.masterGamesTitle },
];


function CatalogTabBar({
  active,
  onChange,
}: {
  active: CatalogTabId;
  onChange: (tab: CatalogTabId) => void;
}) {
  return (
    <div
      role="tablist"
      aria-label={STR.catalog.tabsAria}
      className="flex flex-wrap gap-1 rounded-lg border border-border bg-surface-2/40 p-1"
    >
      {CATALOG_TABS.map((tab) => (
        <button
          key={tab.id}
          type="button"
          role="tab"
          aria-selected={active === tab.id}
          onClick={() => onChange(tab.id)}
          className={cn(
            'rounded-md px-4 py-1.5 text-sm font-medium transition-colors',
            active === tab.id
              ? 'bg-primary text-ink-on-primary'
              : 'text-ink-muted hover:text-ink',
          )}
        >
          {tab.label}
        </button>
      ))}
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


function CoursesSection() {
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
    </div>
  );
}


function IdeaDayCard({
  idea,
  notFound,
  onOpen,
  onToArchive,
}: {
  idea: Idea | null;
  notFound: boolean;
  onOpen: () => void;
  onToArchive: () => void;
}) {
  if (idea) {
    return (
      <Card className="max-w-2xl">
        <CardHeader>
          <p className="font-mono text-xs tracking-[0.18em] text-ink-faint uppercase">
            {STR.catalog.ideaDay.kicker}
          </p>
          <CardTitle className="mt-1 text-lg">{idea.title}</CardTitle>
          <CardDescription className="line-clamp-3">{idea.body}</CardDescription>
        </CardHeader>
        <CardContent>
          <Button size="sm" type="button" onClick={onOpen}>
            {STR.catalog.ideaDay.open}
          </Button>
        </CardContent>
      </Card>
    );
  }

  if (notFound) {
    return (
      <Card className="max-w-2xl border-dashed border-border-strong">
        <CardHeader>
          <p className="font-mono text-xs tracking-[0.18em] text-ink-faint uppercase">
            {STR.catalog.ideaDay.kicker}
          </p>
          <CardTitle className="mt-1 text-lg">{STR.catalog.ideaDay.emptyTitle}</CardTitle>
          <CardDescription>{STR.catalog.ideaDay.emptyText}</CardDescription>
        </CardHeader>
        <CardContent>
          <Button variant="outline" size="sm" type="button" onClick={onToArchive}>
            {STR.catalog.ideaDay.archiveCta}
          </Button>
        </CardContent>
      </Card>
    );
  }

  return null;
}


function IdeaArchiveCard({ idea, onOpen }: { idea: Idea; onOpen: () => void }) {
  return (
    <Card className="flex flex-col">
      <CardHeader>
        <p className="text-xs text-ink-faint">{formatIdeaDate(idea.date)}</p>
        <CardTitle className="mt-1 text-base">{idea.title}</CardTitle>
        <CardDescription className="line-clamp-2">{idea.body}</CardDescription>
      </CardHeader>
      <CardContent className="mt-auto">
        <Button variant="outline" size="sm" type="button" onClick={onOpen} className="w-full">
          {STR.catalog.ideasSection.open}
        </Button>
      </CardContent>
    </Card>
  );
}


function IdeasSection() {
  const section = useIdeasSection();
  const archiveRef = 'catalog-ideas-archive';

  const scrollToArchive = () => {
    document.getElementById(archiveRef)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  
  if (section.selected) {
    return (
      <div className="flex flex-col gap-4">
        <Button
          variant="ghost"
          size="sm"
          type="button"
          onClick={section.close}
          className="self-start"
        >
          ← {STR.treeViewer.toList}
        </Button>
        <TreeViewer
          title={section.selected.title}
          description={section.selected.body}
          tree={section.selected.solution}
          startFen={section.selected.fen}
          onExit={section.close}
        />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="max-w-2xl">
        <h2 className="text-lg font-semibold tracking-tight text-ink">
          {STR.catalog.ideasTitle}
        </h2>
        <p className="mt-1 text-sm text-ink-muted">{STR.catalog.ideasHint}</p>
      </div>

      {section.ideaLoading ? (
        <RouteLoading />
      ) : section.ideaError ? (
        <p role="alert" className="text-sm text-danger">
          {STR.treeViewer.errorLoad}
        </p>
      ) : (
        <IdeaDayCard
          idea={section.ideaOfToday}
          notFound={section.ideaNotFound}
          onOpen={() => (section.ideaOfToday ? section.open(section.ideaOfToday) : undefined)}
          onToArchive={scrollToArchive}
        />
      )}

      <section id={archiveRef} className="flex scroll-mt-24 flex-col gap-3">
        <h3 className="text-base font-semibold tracking-tight text-ink">
          {STR.catalog.ideasSection.archiveTitle}
        </h3>

        {section.archiveLoading ? (
          <RouteLoading />
        ) : section.archiveError ? (
          <p role="alert" className="text-sm text-danger">
            {STR.catalog.errorLoad}
          </p>
        ) : section.archive.length === 0 ? (
          <p className="text-sm text-ink-muted">{STR.catalog.empty}</p>
        ) : (
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {section.archive.map((idea) => (
              <li key={idea.id} className="min-w-0">
                <IdeaArchiveCard idea={idea} onOpen={() => section.open(idea)} />
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}


function MasterGameCard({ game, onOpen }: { game: MasterGameSummary; onOpen: () => void }) {
  return (
    <Card className="flex flex-col">
      <CardHeader>
        <span className="self-start rounded-md border border-primary/30 bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary">
          {game.theme}
        </span>
        <CardTitle className="mt-2 text-base">{game.title}</CardTitle>
      </CardHeader>
      <CardContent className="mt-auto flex items-center justify-between gap-3">
        <p className="text-xs text-ink-faint">
          {game.durationMinutes} {STR.catalog.gamesSection.minutes}
        </p>
        <Button variant="outline" size="sm" type="button" onClick={onOpen}>
          {STR.catalog.gamesSection.open}
        </Button>
      </CardContent>
    </Card>
  );
}


function GamesSection() {
  const section = useGamesSection();

  
  if (section.selected) {
    return (
      <div className="flex flex-col gap-4">
        <Button
          variant="ghost"
          size="sm"
          type="button"
          onClick={section.close}
          className="self-start"
        >
          ← {STR.treeViewer.toList}
        </Button>
        <TreeViewer
          title={section.selected.title}
          description={section.selected.theme}
          tree={section.selected.solution}
          startFen={section.selected.fen}
          onExit={section.close}
        />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="max-w-2xl">
        <h2 className="text-lg font-semibold tracking-tight text-ink">
          {STR.catalog.masterGamesTitle}
        </h2>
        <p className="mt-1 text-sm text-ink-muted">{STR.catalog.masterGamesHint}</p>
      </div>

      {section.detailLoading ? (
        <RouteLoading />
      ) : section.detailError ? (
        <p role="alert" className="text-sm text-danger">
          {STR.treeViewer.errorLoad}
        </p>
      ) : section.gamesLoading ? (
        <RouteLoading />
      ) : section.gamesError ? (
        <p role="alert" className="text-sm text-danger">
          {STR.catalog.errorLoad}
        </p>
      ) : section.games.length === 0 ? (
        <p className="text-sm text-ink-muted">{STR.catalog.empty}</p>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {section.games.map((game) => (
            <li key={game.id} className="min-w-0">
              <MasterGameCard game={game} onOpen={() => section.open(game)} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}


function CatalogBody() {
  const { tab, setTab } = useCatalogTab();
  const tier = useAuthStore((s) => s.user?.tier ?? null);

  return (
    <div className="flex flex-col gap-6">
      <CatalogTabBar active={tab} onChange={setTab} />

      {tab === 'courses' ? (
        <CoursesSection />
      ) : tab === 'ideas' ? (
        <IdeasSection />
      ) : (
        <GamesSection />
      )}

      {tier === 'FREE' ? (
        <p className="max-w-2xl border-t border-border pt-4 text-sm text-ink-faint">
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

