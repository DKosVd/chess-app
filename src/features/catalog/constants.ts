import { LIMITS } from '@/features/access/constants';
import { ROUTES } from '@/routes';
import { STR } from '@/ui/strings';




export const COURSE_PAGE_SIZE = 12;


export const CHAPTER_PAGE_SIZE = 10;


export const CATALOG_PGN_MAX_CHARS = 50_000;


export function courseHref(courseId: string): string {
  return ROUTES.course.replace(':id', courseId);
}


export function courseKindLabel(kind: string): string {
  const labels = STR.catalog.kindLabels;
  return kind in labels ? labels[kind as keyof typeof labels] : kind;
}


export function courseColorLabel(color: string): string {
  const labels = STR.catalog.colorLabels;
  return color in labels ? labels[color as keyof typeof labels] : color;
}


export const FREE_IDEA_LIMIT = LIMITS.catalogIdeas;
export const FREE_MASTER_GAME_LIMIT = LIMITS.catalogGames;
