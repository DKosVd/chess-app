import { useRoute } from 'wouter';
import { ApiError } from '@/lib/api';
import { AreaLoader } from '@/components/ui/loader';
import { StudyView } from '@/features/studies/components/study-view';
import { StudyLoadError, StudyNotFound } from '@/features/studies/components/study-gates';
import { useStudy } from '@/features/studies/hooks/use-studies';
import { ROUTES } from '@/routes';


function StudyBody({ id }: { id: string }) {
  const study = useStudy(id);

  if (study.isLoading) return <AreaLoader />;
  if (study.isError) {
    if (study.error instanceof ApiError && study.error.status === 404) return <StudyNotFound />;
    return <StudyLoadError onRetry={() => void study.refetch()} />;
  }
  if (!study.data) return <StudyNotFound />;
  return <StudyView study={study.data} />;
}


export function StudyPage() {
  const [match, params] = useRoute(ROUTES.study);
  const id = match ? params?.id : undefined;
  if (!id) return <StudyNotFound />;
  return <StudyBody key={id} id={id} />;
}
