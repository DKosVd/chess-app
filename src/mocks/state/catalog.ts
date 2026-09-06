import type { CourseCard, CoursePage } from '@/api/catalog';
import { ApiError } from '@/lib/api';
import { HTTP_STATUS } from '@/constants';
import { CATALOG_COURSE_CARDS, COURSE_PAGES } from '@/mocks/data/catalog';



const pagesById = new Map<string, CoursePage>(COURSE_PAGES.map((p) => [p.id, p]));


export function listCourseCards(): CourseCard[] {
  return CATALOG_COURSE_CARDS.filter((c) => c.status === 'PUBLISHED');
}


export function coursePageOr404(id: string): CoursePage {
  const page = pagesById.get(id);
  if (!page) {
    throw new ApiError('Course not found', HTTP_STATUS.NOT_FOUND);
  }
  return page;
}
