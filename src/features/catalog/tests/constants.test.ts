import { describe, expect, it } from 'vitest';
import { ROUTES } from '@/routes';
import { BOARD_ANIMATION_MS } from '@/features/board/constants';
import {
  CATALOG_TABS,
  COURSE_DESCRIPTION_TOGGLE_CHARS,
  catalogTabHref,
  chapterOfCourse,
  chapterLearnedPercent,
  chapterProgressLabel,
  courseChapterHref,
  courseExplorerHref,
  courseIsLearned,
  courseLineHref,
  courseReviewHref,
  courseReviewLineFromSearch,
  descriptionNeedsToggle,
  gameHref,
  ideaHref,
  isCatalogId,
  learnedLinesOf,
  DEMO_GAP_MS,
  HINT_SHOW_MS,
  LINE_STEP_MS,
  lineFromSearch,
  tabFromSearch,
} from '@/features/catalog/constants';



const UUID = '06060606-0606-4606-8606-060606060606';

describe('Каталог: ссылки просмотра', () => {
  it('собирает адрес идеи и партии из ROUTES', () => {
    expect(ideaHref(UUID)).toBe(`/catalog/ideas/${UUID}`);
    expect(gameHref(UUID)).toBe(`/catalog/games/${UUID}`);
    expect(ROUTES.catalogIdea).toBe('/catalog/ideas/:id');
    expect(ROUTES.catalogGame).toBe('/catalog/games/:id');
  });

  it('кодирует id в адресе, а не подставляет как есть', () => {
    
    const href = ideaHref('../../profile?x=1');

    
    expect(href).toBe('/catalog/ideas/..%2F..%2Fprofile%3Fx%3D1');
    expect(href.split('?')).toHaveLength(1);
  });

  it('адрес каталога с табом ведёт на каталог с параметром', () => {
    expect(catalogTabHref('ideas')).toBe('/catalog?tab=ideas');
    expect(catalogTabHref('games')).toBe('/catalog?tab=games');
  });
});

describe('Каталог: правило «изучен»', () => {
  it('считает изученным только полный прогресс', () => {
    
    expect(courseIsLearned(0)).toBe(false);
    expect(courseIsLearned(33)).toBe(false);
    expect(courseIsLearned(99)).toBe(false);
    expect(courseIsLearned(100)).toBe(true);
    expect(courseIsLearned(120)).toBe(true);
  });
});

describe('Каталог: таб из строки запроса', () => {
  it('читает известный таб', () => {
    for (const tab of CATALOG_TABS) {
      expect(tabFromSearch(`?tab=${tab}`)).toBe(tab);
    }
  });

  it('чужое и пустое значение даёт «курсы»', () => {
    expect(tabFromSearch('')).toBe('courses');
    expect(tabFromSearch('?tab=')).toBe('courses');
    expect(tabFromSearch('?tab=../etc')).toBe('courses');
    expect(tabFromSearch('?other=ideas')).toBe('courses');
  });
});

describe('Каталог: id материала из адреса', () => {
  it('принимает uuid (в любом регистре) и отвергает всё остальное', () => {
    expect(isCatalogId(UUID)).toBe(true);
    expect(isCatalogId(UUID.toUpperCase())).toBe(true);
    expect(isCatalogId('06060606-0606-4606-8606-060606060606/')).toBe(false);
    expect(isCatalogId('../../profile')).toBe(false);
    expect(isCatalogId('slug')).toBe(false);
    expect(isCatalogId('')).toBe(false);
    expect(isCatalogId(undefined)).toBe(false);
  });
});

describe('Каталог: адрес главы и линии', () => {
  it('собирает адрес главы и адрес линии из ROUTES', () => {
    
    expect(ROUTES.courseChapter).toBe('/catalog/courses/:id/chapters/:chapterId');
    expect(courseChapterHref('course', 'chapter')).toBe('/catalog/courses/course/chapters/chapter');
    
    expect(courseExplorerHref('course')).toBe('/catalog/courses/course/explorer');
    expect(courseLineHref('course', 'chapter', 'line')).toBe(
      '/catalog/courses/course/chapters/chapter?line=line',
    );
  });

  it('кодирует id линии, а не подставляет его как есть', () => {
    
    const href = courseLineHref('course', 'chapter', 'a b&c');

    
    expect(href).toBe('/catalog/courses/course/chapters/chapter?line=a+b%26c');
    expect(new URLSearchParams(href.split('?')[1]).getAll('line')).toEqual(['a b&c']);
  });

  it('линию из адреса не выдумывает: пустой и чужой параметр — ничего', () => {
    expect(lineFromSearch('?line=abc')).toBe('abc');
    expect(lineFromSearch('')).toBeNull();
    expect(lineFromSearch('?line=')).toBe('');
    expect(lineFromSearch('?other=abc')).toBeNull();
  });
});

describe('Каталог: глава курса', () => {
  
  const course = {
    id: 'course',
    chapters: [
      {
        id: 'chapter',
        title: 'Глава',
        variations: [
          { id: 'first', title: 'Первая', pgn: '1. e4' },
          { id: 'second', title: 'Вторая', pgn: '1. d4' },
        ],
      },
    ],
  } as unknown as Parameters<typeof chapterOfCourse>[0];

  it('находит главу курса по id, а чужой id — ничего', () => {
    expect(chapterOfCourse(course, 'chapter')?.title).toBe('Глава');
    expect(chapterOfCourse(course, 'чужой')).toBeUndefined();
    expect(chapterOfCourse(course, undefined)).toBeUndefined();
  });
});

describe('Каталог: подпись карточки главы', () => {
  
  const chapter = {
    id: 'chapter',
    title: 'Глава',
    variations: [],
  } as unknown as Parameters<typeof chapterProgressLabel>[0];

  it('с серверным `learnedCount` говорит «выучено N из M», а не только «M линий»', () => {
    expect(chapterProgressLabel({ ...chapter, variationCount: 8, learnedCount: 1 })).toBe(
      'Выучено 1 из 8',
    );
  });

  it('без числа выученных остаётся числом линий: «0 из 8» не выдумываем', () => {
    expect(chapterProgressLabel({ ...chapter, variationCount: 8 })).toBe('8 вариаций');
    
    expect(chapterProgressLabel({ ...chapter, variationCount: 1 })).toBe('1 вариация');
  });

  it('доля для шкалы считается от линий главы, а без числа выученных её нет', () => {
    expect(chapterLearnedPercent({ ...chapter, variationCount: 8, learnedCount: 1 })).toBe(13);
    expect(chapterLearnedPercent({ ...chapter, variationCount: 2, learnedCount: 1 })).toBe(50);
    expect(chapterLearnedPercent({ ...chapter, variationCount: 2, learnedCount: 2 })).toBe(100);
    
    expect(chapterLearnedPercent({ ...chapter, variationCount: 8 })).toBeNull();
    expect(chapterLearnedPercent({ ...chapter, variationCount: 0, learnedCount: 0 })).toBeNull();
  });
});

describe('Каталог: сколько линий курса выучено', () => {
  it('считаем из процента: доля выученных линий и есть `progressPercent`', () => {
    
    expect(learnedLinesOf({ progressPercent: 50, variationCount: 4 })).toBe(2);
    expect(learnedLinesOf({ progressPercent: 100, variationCount: 5 })).toBe(5);
    expect(learnedLinesOf({ progressPercent: 99, variationCount: 5 })).toBe(5);
    expect(learnedLinesOf({ progressPercent: 1, variationCount: 8 })).toBe(0);
  });

  it('без процента или без линий числа нет — не выдумываем «0 из 4»', () => {
    expect(learnedLinesOf({ variationCount: 4 })).toBeNull();
    expect(learnedLinesOf({ progressPercent: 50 })).toBeNull();
    expect(learnedLinesOf({ progressPercent: 50, variationCount: 0 })).toBeNull();
    expect(learnedLinesOf({ progressPercent: Number.NaN, variationCount: 4 })).toBeNull();
  });

  it('не выходим за границы курса: округление и мусорный процент', () => {
    expect(learnedLinesOf({ progressPercent: 120, variationCount: 4 })).toBe(4);
    expect(learnedLinesOf({ progressPercent: -20, variationCount: 4 })).toBe(0);
  });
});

describe('Каталог: адрес повторения курса', () => {
  it('без линии ведёт к очереди, с линией — открывает её тренажёр', () => {
    expect(courseReviewHref(UUID)).toBe(`/catalog/courses/${UUID}/review`);
    expect(courseReviewHref(UUID, 'line-1')).toBe(`/catalog/courses/${UUID}/review?line=line-1`);
  });

  it('читает выбранную линию обратно и не путает её с пустой строкой', () => {
    expect(courseReviewLineFromSearch('?line=line-1')).toBe('line-1');
    expect(courseReviewLineFromSearch('')).toBeNull();
    
    expect(courseReviewLineFromSearch('?tab=courses')).toBeNull();
  });
});

describe('Каталог: раскрытие описания курса', () => {
  it('кнопка раскрытия нужна только длинному описанию', () => {
    
    expect(descriptionNeedsToggle('Коротко.')).toBe(false);
    
    
    expect(descriptionNeedsToggle('а'.repeat(COURSE_DESCRIPTION_TOGGLE_CHARS))).toBe(false);
    expect(descriptionNeedsToggle('а'.repeat(COURSE_DESCRIPTION_TOGGLE_CHARS + 1))).toBe(true);
  });
});

describe('Каталог: темп линии тренажёра', () => {
  it('шаг линии и показ хода медленнее самой анимации хода', () => {
    
    
    
    expect(LINE_STEP_MS).toBeGreaterThan(BOARD_ANIMATION_MS);
    
    expect(HINT_SHOW_MS).toBeGreaterThan(DEMO_GAP_MS);
    expect(DEMO_GAP_MS).toBeGreaterThanOrEqual(BOARD_ANIMATION_MS);
  });
});
