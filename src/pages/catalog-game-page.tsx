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
import { useMasterGameAccess } from '@/features/catalog/hooks/use-master-games';
import { ROUTES } from '@/routes';
import { STR } from '@/ui/strings';




function CatalogGameBody({ id }: { id: string }) {
  const game = useMasterGameAccess(id);

  if (game.isLoading) return <AreaLoader />;
  if (game.isError) return <CatalogLoadError tab="games" onRetry={game.refetch} />;
  
  if (game.locked) return <CatalogLimitGate />;
  if (!game.game) return <CatalogNotFound tab="games" />;

  return (
    <CatalogTree
      source={game.game}
      title={game.game.title}
      description={game.game.theme}
      videoTitle={STR.video.titles.game}
      back={<CatalogBackLink tab="games" />}
      onRefresh={() => void game.refetch()}
    />
  );
}


export function CatalogGamePage() {
  const [match, params] = useRoute(ROUTES.catalogGame);
  const id = match ? params?.id : undefined;

  
  if (!id || !isCatalogId(id)) return <CatalogNotFound tab="games" />;

  
  return <CatalogGameBody key={id} id={id} />;
}
