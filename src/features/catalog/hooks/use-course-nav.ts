import { useRoute, useSearch } from 'wouter';
import { chapterOfCourse, lineFromSearch } from '@/features/catalog/constants';
import { useCourse } from './use-course';
import { ROUTES } from '@/routes';


export function useCourseNav() {
  const [courseMatch, courseParams] = useRoute(ROUTES.course);
  const [chapterMatch, chapterParams] = useRoute(ROUTES.courseChapter);

  
  
  const courseId = chapterMatch ? chapterParams?.id : courseMatch ? courseParams?.id : undefined;
  const chapterId = chapterMatch ? chapterParams?.chapterId : undefined;

  const course = useCourse(courseId);
  const chapter = course.course ? chapterOfCourse(course.course, chapterId) : undefined;

  
  
  
  const pickedLineId = lineFromSearch(useSearch());

  return { ...course, chapter, pickedLineId };
}
