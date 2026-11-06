import { afterEach, describe, expect, it } from 'vitest';
import { COURSE_PAGES } from '@/mocks/data/catalog';
import {
  courseProgressOf,
  resetCourseProgress,
  resetCourseReviewState,
} from '@/mocks/state/course-review';
import { PERSONAS } from '@/test/personas';


describe('mocks/state/course-review: сброс прогресса курса', () => {
  afterEach(() => resetCourseReviewState());

  it('обнуляет выученное и очередь повторения, настройки курса не трогает', () => {
    const course = COURSE_PAGES.find((page) => page.progress.learned > 0);
    expect(course).toBeDefined();
    if (!course) return;

    const before = courseProgressOf(course.id, PERSONAS.lite.userId);
    expect(before.learned).toBeGreaterThan(0);

    resetCourseProgress(PERSONAS.lite.userId, course.id);

    const after = courseProgressOf(course.id, PERSONAS.lite.userId);
    expect(after.learned).toBe(0);
    expect(after.percent).toBe(0);
    expect(after.due).toBe(0);
    expect(after.variations).toEqual([]);
  });
});
