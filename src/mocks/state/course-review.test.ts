import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  DEFAULT_QUIZ_TIMING,
  MAX_QUIZ_DEPTH_MOVES,
  MAX_REQUIRED_ATTEMPTS,
  MIN_QUIZ_DEPTH_MOVES,
  MIN_REQUIRED_ATTEMPTS,
} from '@/api/catalog';
import { COURSE_PAGES } from '@/mocks/data/catalog';
import { coursePageOr404 } from './catalog';
import {
  courseProgressOf,
  courseReviewPage,
  courseSettingsOf,
  dueCountOf,
  learnedCountOf,
  recordVariationAttempt,
  resetCourseReviewState,
  saveCourseSettings,
  variationProgressOf,
} from './course-review';



const USER = 'dd6146ad-4344-4893-b123-a5051e15102b';
const COURSE = '11111111-1111-4111-8111-111111111111';

const DUE_LINE = '11111111-1111-4111-8111-111111111111';

const LEARNING_LINE = '11111111-1111-4111-8111-111111111113';

const FRESH_LINE = '11111111-1111-4111-8111-111111111112';

function queueIds(): string[] {
  return courseReviewPage(USER, COURSE).items.map((item) => item.variation.id);
}


function daysUntil(iso: string | null | undefined): number {
  return Math.round(((iso ? new Date(iso).getTime() : 0) - Date.now()) / 86_400_000);
}

describe('Мок повторения курса: лестница линии', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-10-07T10:00:00Z'));
    resetCourseReviewState();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('очередь курса: сначала само-тесты, затем готовые к повторению', () => {
    
    expect(queueIds()).toEqual([LEARNING_LINE, DUE_LINE]);
    expect(variationProgressOf(DUE_LINE, USER)?.status).toBe('READY');
    expect(variationProgressOf(FRESH_LINE, USER)).toBeNull();
  });

  it('нетронутая линия в очередь не попадает, но первый реп её туда ставит', () => {
    
    expect(queueIds()).not.toContain(FRESH_LINE);

    
    recordVariationAttempt(USER, COURSE, FRESH_LINE, { correct: true });

    
    expect(variationProgressOf(FRESH_LINE, USER)?.status).toBe('LEARNING');
    expect(queueIds()).toContain(FRESH_LINE);
  });

  it('нужная серия верных репов выпускает линию в лестницу на неделю', () => {
    
    expect(courseSettingsOf(USER, COURSE).requiredAttempts).toBe(2);

    
    const progress = recordVariationAttempt(USER, COURSE, LEARNING_LINE, { correct: true });

    
    expect(progress.status).toBe('SCHEDULED');
    expect(daysUntil(progress.nextReviewAt)).toBe(7);
    expect(queueIds()).not.toContain(LEARNING_LINE);
  });

  it('промах сбрасывает серию: линия возвращается к само-тестам', () => {
    
    expect(variationProgressOf(LEARNING_LINE, USER)?.independentSolves).toBe(1);

    
    const progress = recordVariationAttempt(USER, COURSE, LEARNING_LINE, { correct: false });

    
    expect(progress.independentSolves).toBe(0);
    expect(progress.failures).toBe(1);
    expect(progress.status).toBe('LEARNING');
    expect(progress.nextReviewAt).toBeNull();
    expect(queueIds()).toContain(LEARNING_LINE);
  });

  it('попытка раньше срока ничего не двигает', () => {
    
    const before = recordVariationAttempt(USER, COURSE, LEARNING_LINE, { correct: true });
    expect(before.status).toBe('SCHEDULED');

    
    const after = recordVariationAttempt(USER, COURSE, LEARNING_LINE, { correct: true });

    
    expect(after.status).toBe('SCHEDULED');
    expect(after.nextReviewAt).toBe(before.nextReviewAt);
    expect(after.independentSolves).toBe(before.independentSolves);
  });

  it('когда срок наступил, линия снова в очереди и повтор двигает её дальше', () => {
    
    recordVariationAttempt(USER, COURSE, LEARNING_LINE, { correct: true });
    vi.setSystemTime(new Date('2026-10-20T10:00:00Z'));

    
    expect(variationProgressOf(LEARNING_LINE, USER)?.status).toBe('READY');
    expect(queueIds()).toContain(LEARNING_LINE);

    
    const progress = recordVariationAttempt(USER, COURSE, LEARNING_LINE, { correct: true });

    
    expect(progress.status).toBe('SCHEDULED');
    expect(daysUntil(progress.nextReviewAt)).toBe(7);
  });

  it('настройку серии можно сузить и расширить, но только в границах 1..3', () => {
    
    
    
    expect(saveCourseSettings(USER, COURSE, { requiredAttempts: 1 })).toEqual({
      requiredAttempts: 1,
      quizTiming: DEFAULT_QUIZ_TIMING,
      quizDepthMoves: null,
    });
    expect(courseSettingsOf(USER, COURSE).requiredAttempts).toBe(1);
    expect(saveCourseSettings(USER, COURSE, { requiredAttempts: 5 }).requiredAttempts).toBe(
      MAX_REQUIRED_ATTEMPTS,
    );
    expect(saveCourseSettings(USER, COURSE, { requiredAttempts: 9 }).requiredAttempts).toBe(
      MAX_REQUIRED_ATTEMPTS,
    );
    expect(saveCourseSettings(USER, COURSE, { requiredAttempts: 0 }).requiredAttempts).toBe(
      MIN_REQUIRED_ATTEMPTS,
    );
  });

  it('до сохранения отдаёт дефолт: серия 2, самотест после изучения, вся линия', () => {
    
    expect(courseSettingsOf(USER, COURSE)).toEqual({
      requiredAttempts: 2,
      quizTiming: DEFAULT_QUIZ_TIMING,
      quizDepthMoves: null,
    });
  });

  it('момент и глубину самотеста сохраняет, но не выходит из границ контракта', () => {
    
    const saved = saveCourseSettings(USER, COURSE, {
      requiredAttempts: 2,
      quizTiming: 'IMMEDIATE',
      quizDepthMoves: 10,
    });
    const clamped = saveCourseSettings(USER, COURSE, {
      requiredAttempts: 2,
      quizTiming: 'AFTER_LEARN',
      quizDepthMoves: 99,
    });
    const tooSmall = saveCourseSettings(USER, COURSE, {
      requiredAttempts: 2,
      quizTiming: 'AFTER_LEARN',
      quizDepthMoves: 1,
    });

    
    expect(saved).toEqual({
      requiredAttempts: 2,
      quizTiming: 'IMMEDIATE',
      quizDepthMoves: 10,
    });
    expect(clamped.quizDepthMoves).toBe(MAX_QUIZ_DEPTH_MOVES);
    expect(tooSmall.quizDepthMoves).toBe(MIN_QUIZ_DEPTH_MOVES);
    expect(
      saveCourseSettings(USER, COURSE, { requiredAttempts: 2, quizDepthMoves: null })
        .quizDepthMoves,
    ).toBeNull();
  });

  it('запрос без полей самотеста не сбрасывает их в дефолт', () => {
    
    saveCourseSettings(USER, COURSE, {
      requiredAttempts: 2,
      quizTiming: 'IMMEDIATE',
      quizDepthMoves: 10,
    });

    
    const saved = saveCourseSettings(USER, COURSE, { requiredAttempts: 3 });

    
    expect(saved).toEqual({
      requiredAttempts: 3,
      quizTiming: 'IMMEDIATE',
      quizDepthMoves: 10,
    });
  });

  it('с одной настройкой серия набирается за один реп', () => {
    
    saveCourseSettings(USER, COURSE, { requiredAttempts: 1 });

    
    const progress = recordVariationAttempt(USER, COURSE, FRESH_LINE, { correct: true });

    
    expect(progress.status).toBe('SCHEDULED');
  });

  it('чужой линии прогресс не пишется: 404, а не тихая запись', () => {
    expect(() =>
      recordVariationAttempt(USER, COURSE, '99999999-9999-4999-8999-999999999999', {
        correct: true,
      }),
    ).toThrowError(/Variation not found/);
  });

  it('счётчик «к повторению» на курсе совпадает с очередью', () => {
    
    expect(dueCountOf(COURSE, USER)).toBe(queueIds().length);
    expect(dueCountOf(COURSE, USER)).toBe(2);
  });

  it('курс без линий в повторении отдаёт пустую очередь, а не ошибку', () => {
    
    const emptyCourse = COURSE_PAGES.find((page) => page.progress.variations.length === 0);
    if (!emptyCourse) throw new Error('В сиде нет курса без тренированных линий');

    
    expect(courseReviewPage(USER, emptyCourse.id).items).toEqual([]);
    expect(dueCountOf(emptyCourse.id, USER)).toBe(0);
  });

  it('ручка прогресса говорит то же, что страница курса', () => {
    
    
    expect(courseProgressOf(COURSE, USER)).toEqual(coursePageOr404(COURSE, USER).progress);
  });

  it('выученное в главах сходится с прогрессом курса', () => {
    
    const page = coursePageOr404(COURSE, USER);

    
    
    const inChapters = page.chapters.reduce((sum, chapter) => sum + (chapter.learnedCount ?? 0), 0);
    expect(inChapters).toBe(page.progress.learned);
    
    const lines = (COURSE_PAGES.find((item) => item.id === COURSE)?.chapters ?? []).flatMap(
      (chapter) => chapter.variations,
    );
    expect(learnedCountOf(lines, USER)).toBe(page.progress.learned);
  });

  it('реп двигает прогресс: линия выходит из само-тестов, и счётчик уменьшается', () => {
    
    const before = courseProgressOf(COURSE, USER);
    expect(variationProgressOf(LEARNING_LINE, USER)?.status).toBe('LEARNING');

    
    recordVariationAttempt(USER, COURSE, LEARNING_LINE, { correct: true });

    
    
    const after = courseProgressOf(COURSE, USER);
    expect(variationProgressOf(LEARNING_LINE, USER)?.status).toBe('SCHEDULED');
    expect(after.variations).toHaveLength(before.variations.length);
    expect(after.due).toBe(before.due - 1);
    expect(after.due).toBe(dueCountOf(COURSE, USER));
  });
});
