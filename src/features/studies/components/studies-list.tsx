import { Plus } from '@phosphor-icons/react';
import { Link } from 'wouter';
import { Button, buttonVariants } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { PageHeader } from '@/components/ui/page-header';
import { Pager } from '@/components/ui/pager';
import { Segmented } from '@/components/ui/segmented';
import { AreaLoader } from '@/components/ui/loader';
import { StudyCard } from '@/features/studies/components/study-card';
import { useStudiesListScreen } from '@/features/studies/hooks/use-studies-list-screen';
import { STUDY_TABS, type StudyTabId } from '@/features/studies/constants';
import { ROUTES } from '@/routes';
import { STR } from '@/ui/strings';

const TAB_LABELS: { value: StudyTabId; label: string }[] = [
  { value: STUDY_TABS[0], label: STR.studies.tabOwned },
  { value: STUDY_TABS[1], label: STR.studies.tabShared },
];


function StudiesHeader() {
  return (
    <PageHeader
      title={STR.studies.title}
      description={STR.studies.description}
      actions={
        <Link href={ROUTES.studyNew} className={buttonVariants({ size: 'sm' })}>
          <Plus aria-hidden="true" />
          {STR.studies.create}
        </Link>
      }
    />
  );
}


function StudiesBody() {
  const list = useStudiesListScreen();
  const empty = !list.isLoading && list.items.length === 0;

  return (
    <div className="flex min-w-0 flex-col gap-4">
      <Segmented
        label={STR.studies.tabsAria}
        value={list.tab}
        onChange={(value) => list.setTab(value as StudyTabId)}
        options={TAB_LABELS}
      />

      {list.isError ? (
        <Card className="flex flex-col items-start gap-3 p-4">
          <p role="alert" className="text-sm text-miss-text">
            {STR.studies.errors.loadList}
          </p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            loading={list.isFetching}
            onClick={() => void list.refetch()}
          >
            {STR.studies.errors.retry}
          </Button>
        </Card>
      ) : list.isLoading && list.items.length === 0 ? (
        <AreaLoader />
      ) : empty ? (
        <Card className="flex max-w-xl flex-col gap-2 p-5">
          <h2 className="text-[17px] font-semibold text-ink">
            {list.tab === 'owned' ? STR.studies.emptyOwnedTitle : STR.studies.emptySharedTitle}
          </h2>
          <p className="text-sm text-ink-2">
            {list.tab === 'owned' ? STR.studies.emptyOwnedText : STR.studies.emptySharedText}
          </p>
          {list.tab === 'owned' ? (
            <Link href={ROUTES.studyNew} className={buttonVariants({ size: 'sm' })}>
              {STR.studies.create}
            </Link>
          ) : null}
        </Card>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 2xl:grid-cols-3">
          {list.items.map((study) => (
            <StudyCard key={study.id} study={study} />
          ))}
        </div>
      )}

      <Pager
        page={list.page}
        totalPages={list.totalPages}
        onPrev={() => list.setPage(list.page - 1)}
        onNext={() => list.setPage(list.page + 1)}
      />
    </div>
  );
}


export function StudiesList() {
  return (
    <div className="flex flex-col gap-4">
      <StudiesHeader />
      <StudiesBody />
    </div>
  );
}
