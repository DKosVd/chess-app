import { useSearch } from 'wouter';
import { chapterOfCourse, lineFromSearch } from './constants';
import { useCourse } from './use-course';
import { useCourseChapters } from './use-course-chapters';


export function useCourseChapter(courseId: string | undefined, chapterId: string | undefined) {
  const course = useCourse(courseId);
  const chapter = course.course ? chapterOfCourse(course.course, chapterId) : undefined;

  const lines = useCourseChapters(course.course?.id, chapter && !course.gated ? chapter.id : null);

  const pickedLineId = lineFromSearch(useSearch());
  const selected = lines.variations.find((item) => item.id === pickedLineId) ?? null;

  return {
    ...course,
    chapter,
    
    chapterMissing: Boolean(course.course) && !chapter && !course.gated,
    lines,
    selected,
  };
}
