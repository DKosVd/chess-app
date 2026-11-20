import { useRoute } from 'wouter';
import { AreaLoader } from '@/components/ui/loader';
import { StudyForm } from '@/features/studies/components/study-form';
import { StudyLoadError, StudyNotFound } from '@/features/studies/components/study-gates';
import { useStudy, useStudyPgn } from '@/features/studies/hooks/use-studies';
import { ROUTES } from '@/routes';


function StudyEditBody({ id }: { id: string }) {
  const study = useStudy(id);
  const pgn = useStudyPgn(id, study.data?.permissions.canEdit === true);

  if (study.isLoading || (study.data?.permissions.canEdit && pgn.isLoading)) {
    return <AreaLoader />;
  }
  if (study.isError) return <StudyLoadError onRetry={() => void study.refetch()} />;
  if (!study.data || !study.data.permissions.canEdit) return <StudyNotFound />;
  if (pgn.isError || pgn.data === undefined) {
    return <StudyLoadError onRetry={() => void pgn.refetch()} />;
  }

  return <StudyForm mode="edit" study={study.data} initialPgn={pgn.data} />;
}


export function StudyNewPage() {
  return <StudyForm mode="create" />;
}


export function StudyEditPage() {
  const [match, params] = useRoute(ROUTES.studyEdit);
  const id = match ? params?.id : undefined;
  
  if (!id) return <StudyNotFound />;
  return <StudyEditBody key={id} id={id} />;
}
