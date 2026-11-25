import type { QuestCode } from '@/api/gamification';
import { QUEST_HREF } from '@/features/gamification/constants';
import { ROUTES } from '@/routes';


function isInternalHref(href: unknown): href is string {
  return typeof href === 'string' && href.startsWith('/') && !href.startsWith('//');
}


export function safeInternalHref(href: string | null | undefined): string {
  return isInternalHref(href) ? href : ROUTES.trainingRoom;
}


export function questHref(item: { code: QuestCode; href?: string | null }): string {
  return isInternalHref(item.href) ? item.href : (QUEST_HREF[item.code] ?? ROUTES.trainingRoom);
}
