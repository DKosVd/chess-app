import type { CourseLineType, CourseVariation } from '@/api/catalog';


const KINDS: readonly CourseLineType[] = ['theoretic', 'exercise', 'repeat'];

export function lineKindOf(
  variation: Pick<CourseVariation, 'type'> & { theoretical?: boolean | null },
): CourseLineType {
  const raw = variation.type?.trim().toLowerCase();
  const kind = KINDS.find((candidate) => candidate === raw);
  if (kind) return kind;
  return variation.theoretical === true ? 'theoretic' : 'repeat';
}
