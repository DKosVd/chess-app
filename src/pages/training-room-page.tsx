import { Redirect, useSearch } from 'wouter';
import { ROUTES } from '@/routes';


export function TrainingRoomPage() {
  const search = useSearch();
  const params = new URLSearchParams(search);
  if (params.get('mode') === 'daily') {
    return <Redirect to={ROUTES.home} replace />;
  }

  return <Redirect to={ROUTES.trainDrills} replace />;
}
