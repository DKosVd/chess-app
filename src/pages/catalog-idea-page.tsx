import { useRoute } from 'wouter';
import { AreaLoader } from '@/components/ui/loader';
import { CatalogBackLink } from '@/features/catalog/components/catalog-back-link';
import {
  CatalogLimitGate,
  CatalogLoadError,
  CatalogNotFound,
} from '@/features/catalog/components/catalog-gates';
import { CatalogTree } from '@/features/catalog/components/catalog-tree';
import { isCatalogId } from '@/features/catalog/constants';
import { useCatalogIdea } from '@/features/catalog/hooks/use-catalog-ideas';
import { ROUTES } from '@/routes';
import { STR } from '@/ui/strings';




function CatalogIdeaBody({ id }: { id: string }) {
  const idea = useCatalogIdea(id);

  if (idea.isLoading) return <AreaLoader />;
  if (idea.isError) return <CatalogLoadError tab="ideas" onRetry={idea.refetch} />;
  
  if (idea.locked) return <CatalogLimitGate />;
  if (!idea.idea) return <CatalogNotFound tab="ideas" />;

  return (
    <CatalogTree
      source={idea.idea}
      title={idea.idea.title}
      description={idea.idea.body}
      videoTitle={STR.video.titles.idea}
      back={<CatalogBackLink tab="ideas" />}
      onRefresh={() => void idea.refetch()}
    />
  );
}


export function CatalogIdeaPage() {
  const [match, params] = useRoute(ROUTES.catalogIdea);
  const id = match ? params?.id : undefined;

  
  if (!id || !isCatalogId(id)) return <CatalogNotFound tab="ideas" />;

  
  return <CatalogIdeaBody key={id} id={id} />;
}
