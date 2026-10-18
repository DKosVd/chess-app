import { useSearch } from 'wouter';
import { chapterOfCourse, lineFromSearch } from '@/features/catalog/constants';
import { DEFAULT_QUIZ_TIMING } from '@/api/catalog';
import { useCourse } from './use-course';
import { useCourseChapters } from './use-course-chapters';
import { useCourseSettings } from './use-course-settings';
import { useLineReps } from './use-line-reps';


export function useCourseChapter(courseId: string | undefined, chapterId: string | undefined) {
  const course = useCourse(courseId);
  const chapter = course.course ? chapterOfCourse(course.course, chapterId) : undefined;

  const lines = useCourseChapters(course.course?.id, chapter && !course.gated ? chapter.id : null);

  const pickedLineId = lineFromSearch(useSearch());
  const selected = lines.variations.find((item) => item.id === pickedLineId) ?? null;

  const allowed = Boolean(course.course) && !course.gated;
  const settings = useCourseSettings(course.course?.id, allowed);
  const reps = useLineReps({
    courseId: course.course?.id,
    lineId: selected?.id,
    progress: selected ? course.progressByVariation[selected.id] : undefined,
    requiredAttempts: settings.requiredAttempts,
  });

  return {
    ...course,
    chapter,
    
    chapterMissing: Boolean(course.course) && !chapter && !course.gated,
    lines,
    selected,

    
    series: reps.series,
    
    firstPass: reps.firstPass && (settings.quizTiming ?? DEFAULT_QUIZ_TIMING) === 'AFTER_LEARN',
    
    showLine: (settings.quizTiming ?? DEFAULT_QUIZ_TIMING) === 'AFTER_LEARN',
    recordRep: reps.recordRep,
    repSent: reps.repSent,
    repError: reps.repError,
    
    repCounted: reps.repCounted,
  };
}
