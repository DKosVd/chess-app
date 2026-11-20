import { ROUTES } from '@/routes';

export const RETURN_TO_PARAM = 'next';


export function safeReturnTo(search: string): string | null {
  const value = new URLSearchParams(search).get(RETURN_TO_PARAM);
  if (!value || !value.startsWith('/') || value.startsWith('//')) return null;
  return value;
}


export function loginHrefWithReturnTo(path: string, search: string): string {
  const next = `${path}${search}`;
  return `${ROUTES.login}?${new URLSearchParams({ [RETURN_TO_PARAM]: next }).toString()}`;
}
