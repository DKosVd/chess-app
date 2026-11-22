import { ROUTES } from '@/routes';


export function themeHref(themeId: string): string {
  return ROUTES.theme.replace(':themeId', encodeURIComponent(themeId));
}


export const THEME_TASK_QUERY_PARAM = 'task';


export function themeTaskHref(themeId: string, positionId: string): string {
  const query = new URLSearchParams({ [THEME_TASK_QUERY_PARAM]: positionId });
  return `${themeHref(themeId)}?${query.toString()}`;
}


export const PLAN_PANEL = 'border-accent-deep bg-accent-deep text-accent-ink';

export const PLAN_PANEL_FILL = 'flex flex-1 flex-col';

export const PLAN_PANEL_MUTED = 'text-accent-ink-2';

export const PLAN_PANEL_ROW = 'hover:bg-accent-ink/10';

export const PLAN_PANEL_ACTION =
  'bg-accent-ink text-accent-deep hover:bg-accent-ink-2 hover:text-accent-deep';

export const PLAN_PANEL_QUIET = 'text-accent-ink hover:bg-accent-ink/10 hover:text-accent-ink';
