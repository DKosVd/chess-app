import { useMemo } from 'react';
import type { CourseVariation } from '@/api/catalog';
import { courseLine, type CourseLine } from '@/features/catalog/utils/course-line';


export function useCourseLine(
  variation: Pick<CourseVariation, 'pgn' | 'fen'>,
  courseColor: string,
): CourseLine | null {
  return useMemo(() => courseLine(variation, courseColor), [variation, courseColor]);
}
