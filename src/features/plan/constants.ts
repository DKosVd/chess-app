import { ROUTES } from '@/routes';


export function themeHref(themeId: string): string {
  return ROUTES.theme.replace(':themeId', encodeURIComponent(themeId));
}
