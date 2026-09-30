import { Redirect } from 'wouter';
import { ROUTES } from '@/routes';


export function ChallengeRedirectPage() {
  return <Redirect to={ROUTES.challenge} replace />;
}
