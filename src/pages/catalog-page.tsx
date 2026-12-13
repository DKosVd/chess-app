import { Check } from '@phosphor-icons/react';
import { memo } from 'react';
import { Link } from 'wouter';
import { Segmented } from '@/components/ui/segmented';
import { Badge } from '@/components/ui/badge';
import { Button, buttonVariants } from '@/components/ui/button';
import {
  Card,
  CARD_HOVER,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Meter } from '@/components/ui/meter';
import { Pager } from '@/components/ui/pager';
import { PageHeader } from '@/components/ui/page-header';
import { LoadingArea } from '@/components/ui/loader';
import { useSidebar } from '@/components/ui/sidebar';
import type { CourseCard, Idea, MasterGameSummary } from '@/api/catalog';
import { useAccess } from '@/features/access/hooks/use-access';
import { CoverImage } from '@/features/catalog/components/cover-image';
import { CatalogHub } from '@/features/catalog/components/catalog-hub';
import { CourseColorGlyph } from '@/features/catalog/components/course-color-glyph';
import { CatalogLoadError } from '@/features/catalog/components/catalog-gates';
import {
  CARD_COVER_BOX,
  CARD_GRID,
  COURSE_CARD_GRID,
  courseColorLabel,
  courseHref,
  courseIsLearned,
  courseKindLabel,
  COURSE_CARD_TEXT_BOX,
  COURSE_CARD_TITLE_BOX,
  gameHref,
  ideaHref,
  learnedLinesOf,
  type CatalogTabId,
} from '@/features/catalog/constants';
import { CourseFilterBar } from '@/features/catalog/components/course-filter-bar';
import { useCatalogCourses } from '@/features/catalog/hooks/use-catalog';
import { useCatalogTab } from '@/features/catalog/hooks/use-catalog-tab';
import { useCourseFilters } from '@/features/catalog/hooks/use-course-filters';
import {
  formatIdeaDate,
  useCatalogIdeas,
  useIdeaOfToday,
} from '@/features/catalog/hooks/use-catalog-ideas';
import { useMasterGames } from '@/features/catalog/hooks/use-master-games';
import { cn } from '@/lib/cn';
import { pluralForm } from '@/lib/plural';
import { ROUTES } from '@/routes';
import { STR } from '@/ui/strings';


function CatalogHeader() {
  return <PageHeader title={STR.catalog.title} description={STR.catalog.cardLead} />;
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
    <Segmented
      label={STR.catalog.tabsAria}
      value={active}
      onChange={onChange}
      options={CATALOG_TABS.map((tab) => ({ value: tab.id, label: tab.label }))}
    />
  );
}


const CourseCardItem = memo(function CourseCardItem({ course }: { course: CourseCard }) {
  const kindLabel = courseKindLabel(course.kind);
  const colorLabel = courseColorLabel(course.color);
  
  
  const percent = Math.min(100, Math.max(0, Math.floor(course.progressPercent)));
  const learned = courseIsLearned(percent);
  
  const learnedLines = learnedLinesOf({ ...course, progressPercent: percent });

  return (
    
    <Link
      href={courseHref(course.id)}
      aria-label={`${STR.catalog.card.open}: ${course.title}`}
      className="group flex h-full rounded-lg"
    >
      <Card
        className={cn(
          
          
          
          'flex h-full w-full flex-col overflow-hidden sm:flex-row',
          
          
          
          CARD_HOVER,
          'group-focus-visible:ring-2 group-focus-visible:ring-accent-edge',
        )}
      >
        
        <CoverImage
          owner={course}
          reserve
          className={cn(CARD_COVER_BOX, 'max-sm:w-full max-sm:max-w-none')}
        />
        <div className="flex min-w-0 flex-1 flex-col">
          <CardHeader className="px-3 pt-3 pb-2">
            
            <div className="flex items-center gap-2">
              
              <Badge variant="accent" className="min-w-0 truncate" title={kindLabel}>
                {kindLabel}
              </Badge>
              
              <span className="min-w-0 shrink-0" title={colorLabel}>
                <CourseColorGlyph color={course.color} className="size-5" />
              </span>
              
              {course.premium ? (
                <Badge variant="premium" size="sm" className="shrink-0">
                  {STR.catalog.card.premium}
                </Badge>
              ) : null}
            </div>
            
            <CardTitle as="h3" className={cn('mt-1.5', COURSE_CARD_TITLE_BOX)}>
              {course.title}
            </CardTitle>
            <CardDescription className={COURSE_CARD_TEXT_BOX}>{course.description}</CardDescription>
          </CardHeader>
          <CardContent className="mt-auto flex flex-col gap-2 px-3 py-2.5">
            <p className="text-[15px] text-ink-3">
              {course.authorName} · {course.estimatedMinutes} {STR.catalog.card.minutes} ·{' '}
              {course.variationCount}{' '}
              {pluralForm(course.variationCount, STR.catalog.card.variationsForms)}
            </p>

            
            <div className="flex flex-col gap-1.5">
              <span className="flex items-center justify-between gap-2 text-[15px] text-ink-2">
                <span className="flex items-center gap-1.5">
                  {learned ? (
                    <>
                      <Check aria-hidden="true" className="size-4 shrink-0 text-good-text" />
                      <span className="text-good-text">{STR.catalog.card.learned}</span>
                    </>
                  ) : (
                    STR.catalog.card.trained
                  )}
                </span>
                {learnedLines == null || learnedLines === 0 ? null : (
                  <span className="figure shrink-0 text-ink-3">
                    <span className="sr-only">{STR.catalog.card.learnedLines}: </span>
                    {learnedLines} / {course.variationCount}
                  </span>
                )}
              </span>
              {learned ? null : <Meter percent={percent} label={STR.catalog.card.progressAria} />}
            </div>
          </CardContent>
        </div>
      </Card>
    </Link>
  );
});


function CoursesSection() {
  
  
  const { filters, setFilters, hasFilters } = useCourseFilters();
  
  
  const access = useAccess();
  const { courses, page, setPage, totalPages, total, isLoading, isError, isFetching, refetch } =
    useCatalogCourses(filters);
  
  const firstLoad = isLoading && courses.length === 0;

  return (
    <div className="flex flex-col gap-4">
      <div className="max-w-2xl">
        <h2 className="text-[17px] font-semibold tracking-[-0.01em] text-ink">
          {STR.catalog.coursesTitle}
        </h2>
      </div>

      <CourseFilterBar
        filters={filters}
        onChange={setFilters}
        showPremium={access.canSeePremium(true)}
      />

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
      <div className="max-w-2xl">
        <h2 className="text-[17px] font-semibold tracking-[-0.01em] text-ink">
          {STR.catalog.ideasTitle}
        </h2>
        <p className="mt-1 text-sm text-ink-2">{STR.catalog.ideasHint}</p>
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
      <div className="max-w-2xl">
        <h2 className="text-[17px] font-semibold tracking-[-0.01em] text-ink">
          {STR.catalog.masterGamesTitle}
        </h2>
        <p className="mt-1 text-sm text-ink-2">{STR.catalog.masterGamesHint}</p>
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
      ) : (
        <CatalogTabBar active={tab} onChange={setTab} />
      )}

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
  return (
    <div className="flex flex-col gap-6">
      <CatalogHeader />
      <CatalogBody />
    </div>
  );
}
