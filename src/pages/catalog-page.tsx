import { Link } from 'wouter';
import { Badge } from '@/components/ui/badge';
import { Button, buttonVariants } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Pager } from '@/components/ui/pager';
import { LoadingArea } from '@/components/ui/loader';
import { useSidebar } from '@/components/ui/sidebar';
import type { Idea, MasterGameSummary } from '@/api/catalog';
import { useAccess } from '@/features/access/hooks/use-access';
import { CatalogHub } from '@/features/catalog/components/catalog-hub';
import { CatalogLoadError } from '@/features/catalog/components/catalog-gates';
import { CourseCardItem } from '@/features/catalog/components/course-card';
import { CourseFilterPills } from '@/features/catalog/components/course-filter-pills';
import {
  CARD_GRID,
  COURSE_CARD_GRID,
  CATALOG_SECTION_TITLE,
  gameHref,
  ideaHref,
} from '@/features/catalog/constants';
import { useCatalogCourses } from '@/features/catalog/hooks/use-catalog';
import { useCatalogTab } from '@/features/catalog/hooks/use-catalog-tab';
import { useCatalogTabDefault } from '@/features/catalog/hooks/use-catalog-tab-default';
import { useCourseFilters } from '@/features/catalog/hooks/use-course-filters';
import {
  formatIdeaDate,
  useCatalogIdeas,
  useIdeaOfToday,
} from '@/features/catalog/hooks/use-catalog-ideas';
import { useMasterGames } from '@/features/catalog/hooks/use-master-games';
import { cn } from '@/lib/cn';
import { ROUTES } from '@/routes';
import { STR } from '@/ui/strings';


function CoursesSection() {
  
  
  const { filters, setFilters, hasFilters } = useCourseFilters();
  
  
  const access = useAccess();
  const { courses, page, setPage, totalPages, total, isLoading, isError, isFetching, refetch } =
    useCatalogCourses(filters);
  
  const firstLoad = isLoading && courses.length === 0;

  return (
    <div className="flex flex-col gap-8">
      
      <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-4">
        <h1 className={CATALOG_SECTION_TITLE}>{STR.catalog.coursesTitle}</h1>
        <CourseFilterPills
          filters={filters}
          onChange={setFilters}
          showPremium={access.canSeePremium(true)}
        />
      </div>

      {firstLoad ? (
        <LoadingArea />
      ) : isError ? (
        <CatalogLoadError tab="courses" onRetry={refetch} back={false} />
      ) : courses.length === 0 ? (
        
        
        
        
        <div className="flex max-w-xl flex-col items-start gap-3">
          {hasFilters ? (
            <p className="text-sm text-ink-2">{STR.catalog.filtersEmpty}</p>
          ) : (
            <>
              
              <p className="text-sm text-ink-2">
                {total > 0 ? STR.catalog.emptyPage : STR.catalog.empty}
              </p>
              {total > 0 ? (
                <Link
                  href={ROUTES.billing}
                  className={cn(buttonVariants({ variant: 'outline', size: 'sm' }))}
                >
                  {STR.catalog.gateCta}
                </Link>
              ) : null}
            </>
          )}
        </div>
      ) : (
        
        <ul aria-busy={isFetching} className={COURSE_CARD_GRID}>
          {courses.map((course) => (
            <li key={course.id} className="min-w-0">
              <CourseCardItem course={course} />
            </li>
          ))}
        </ul>
      )}

      
      {isFetching && !firstLoad ? (
        <p role="status" className="text-[15px] text-ink-2">
          {STR.catalog.updating}
        </p>
      ) : null}

      <Pager
        page={page}
        totalPages={totalPages}
        onPrev={() => setPage(page - 1)}
        onNext={() => setPage(page + 1)}
      />
    </div>
  );
}


function IdeaDayCard({
  idea,
  notFound,
  onToArchive,
}: {
  idea: Idea | null;
  notFound: boolean;
  onToArchive: () => void;
}) {
  if (idea) {
    return (
      <Card className="max-w-2xl">
        <CardHeader>
          <CardTitle as="h3">{idea.title}</CardTitle>
          <CardDescription className="line-clamp-3">{idea.body}</CardDescription>
        </CardHeader>
        <CardContent>
          
          <Link href={ideaHref(idea.id)} className={cn(buttonVariants({ size: 'sm' }))}>
            {STR.catalog.ideaDay.open}
          </Link>
        </CardContent>
      </Card>
    );
  }

  if (notFound) {
    return (
      <Card className="max-w-2xl">
        <CardHeader>
          <CardTitle as="h3">{STR.catalog.ideaDay.emptyTitle}</CardTitle>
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


function IdeaArchiveCard({ idea }: { idea: Idea }) {
  return (
    <Card className="flex flex-row items-center gap-2">
      <CardHeader className="min-w-0 flex-1">
        <p className="text-xs text-ink-3">{formatIdeaDate(idea.date)}</p>
        <CardTitle className="mt-1">{idea.title}</CardTitle>
        <CardDescription className="line-clamp-2">{idea.body}</CardDescription>
      </CardHeader>
      <CardContent className="shrink-0">
        <Link
          href={ideaHref(idea.id)}
          className={cn(buttonVariants({ variant: 'outline', size: 'sm' }))}
        >
          {STR.catalog.ideasSection.open}
        </Link>
      </CardContent>
    </Card>
  );
}


function IdeasSection() {
  const today = useIdeaOfToday();
  const archive = useCatalogIdeas();
  const archiveRef = 'catalog-ideas-archive';

  const scrollToArchive = () => {
    const node = document.getElementById(archiveRef);
    if (!node) return;
    
    
    const smooth = !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    node.scrollIntoView({ behavior: smooth ? 'smooth' : 'auto', block: 'start' });
    
    
    node.focus({ preventScroll: true });
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <h1 className={CATALOG_SECTION_TITLE}>{STR.catalog.ideasTitle}</h1>
        <p className="max-w-2xl text-[15px] text-ink-2">{STR.catalog.ideasHint}</p>
      </div>

      {today.isLoading ? (
        <LoadingArea />
      ) : today.isError ? (
        <CatalogLoadError
          tab="ideas"
          onRetry={today.refetch}
          back={false}
          text={STR.treeViewer.errorLoad}
        />
      ) : (
        <IdeaDayCard idea={today.idea} notFound={today.notFound} onToArchive={scrollToArchive} />
      )}

      <section id={archiveRef} tabIndex={-1} className="flex scroll-mt-24 flex-col gap-3">
        <h3 className="text-base font-semibold tracking-tight text-ink">
          {STR.catalog.ideasSection.archiveTitle}
        </h3>

        {archive.isLoading ? (
          <LoadingArea />
        ) : archive.isError ? (
          <CatalogLoadError tab="ideas" onRetry={archive.refetch} back={false} />
        ) : archive.ideas.length === 0 ? (
          <p className="text-sm text-ink-2">{STR.catalog.empty}</p>
        ) : (
          <ul className={CARD_GRID}>
            {archive.ideas.map((idea) => (
              <li key={idea.id} className="min-w-0">
                <IdeaArchiveCard idea={idea} />
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}


function MasterGameCard({ game }: { game: MasterGameSummary }) {
  return (
    <Card className="flex flex-row items-center gap-3">
      <CardHeader className="min-w-0 flex-1">
        <Badge variant="accent" size="sm" className="self-start">
          {game.theme}
        </Badge>
        <CardTitle className="mt-2">{game.title}</CardTitle>
      </CardHeader>
      <CardContent className="flex shrink-0 items-center gap-3">
        <p className="text-xs text-ink-3">
          {game.durationMinutes} {STR.catalog.gamesSection.minutes}
        </p>
        <Link
          href={gameHref(game.id)}
          className={cn(buttonVariants({ variant: 'outline', size: 'sm' }))}
        >
          {STR.catalog.gamesSection.open}
        </Link>
      </CardContent>
    </Card>
  );
}


function GamesSection() {
  const list = useMasterGames();

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-2">
        <h1 className={CATALOG_SECTION_TITLE}>{STR.catalog.masterGamesTitle}</h1>
        <p className="max-w-2xl text-[15px] text-ink-2">{STR.catalog.masterGamesHint}</p>
      </div>

      {list.isLoading ? (
        <LoadingArea />
      ) : list.isError ? (
        <CatalogLoadError tab="games" onRetry={list.refetch} back={false} />
      ) : list.games.length === 0 ? (
        <p className="text-sm text-ink-2">{STR.catalog.empty}</p>
      ) : (
        <ul className={CARD_GRID}>
          {list.games.map((game) => (
            <li key={game.id} className="min-w-0">
              <MasterGameCard game={game} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}


function CatalogBody() {
  const { tab, hasTab, setTab } = useCatalogTab();
  const { limit } = useAccess();
  
  
  
  const { isMobile } = useSidebar();
  useCatalogTabDefault(!isMobile);
  
  const limited = limit('catalogIdeas') !== Number.POSITIVE_INFINITY;

  
  
  if (isMobile && !hasTab) {
    return <CatalogHub onSelect={setTab} />;
  }

  return (
    <div className="flex flex-col gap-6">
      {isMobile ? (
        <Link
          href={ROUTES.catalog}
          className={cn(buttonVariants({ variant: 'ghost', size: 'sm' }), 'self-start')}
        >
          ← {STR.catalog.backToCatalog}
        </Link>
      ) : null}

      {tab === 'courses' ? (
        <CoursesSection />
      ) : tab === 'ideas' ? (
        <IdeasSection />
      ) : (
        <GamesSection />
      )}

      {limited ? (
        <p className="max-w-2xl border-t border-border pt-4 text-sm text-ink-3">
          {STR.catalog.liteHint}
          <Link
            href={ROUTES.billing}
            className="ml-1 font-medium text-accent-text underline-offset-2 hover:underline"
          >
            {STR.catalog.gateCta}
          </Link>
        </p>
      ) : null}
    </div>
  );
}


export function CatalogPage() {
  return <CatalogBody />;
}
