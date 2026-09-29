import { Redirect, useSearch } from 'wouter';
import { themeHref } from '@/features/plan/constants';
import { ROUTES } from '@/routes';


export function TrainingRoomPage() {
  const search = useSearch();
  const params = new URLSearchParams(search);
  if (params.get('mode') === 'daily') {
    const themeId = params.get('themeId');
    return <Redirect to={themeId ? themeHref(themeId) : ROUTES.trainDrills} replace />;
  }

  return <Redirect to={ROUTES.trainDrills} replace />;
}
