import { ROUTES } from '@/routes';


export function safeInternalHref(href: string): string {
  return href.startsWith('/') && !href.startsWith('//') ? href : ROUTES.trainingRoom;
}
