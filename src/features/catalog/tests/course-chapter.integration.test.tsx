import { fireEvent, screen, waitFor, within } from '@testing-library/react';
import { HttpResponse, http } from 'msw';
import { describe, expect, it } from 'vitest';
import type { CourseChapterPage, CourseVariation } from '@/api/catalog';
import { COURSE_PAGES } from '@/mocks/data/catalog';
import { server } from '@/test/setup-tests';
import { renderApp } from '@/test/render-app';
import { STR } from '@/ui/strings';
import { courseLine } from '@/features/catalog/utils/course-line';
import { splitLineTitle } from '@/features/catalog/utils/line-title';
import { courseChapterHref, courseHref, courseLineHref } from '@/features/catalog/constants';



const seededCourse = COURSE_PAGES.find((page) => page.chapters.length > 1);
if (!seededCourse) throw new Error('В сидах нет курса с несколькими главами');


const course = seededCourse;

const [firstChapter, secondChapter] = course.chapters;
if (!firstChapter || !secondChapter) throw new Error('У курса меньше двух глав');

const firstLine = firstChapter.variations[0];
const secondLine = firstChapter.variations[1];
if (!firstLine || !secondLine) throw new Error('В главе меньше двух линий');


const premiumCourse = COURSE_PAGES.find((page) => page.premium);
if (!premiumCourse) throw new Error('В сидах нет платного курса');


const nameOf = (variation: CourseVariation): string => splitLineTitle(variation.title).title;


function menu(): ReturnType<typeof within> {
  const node = document.querySelector('[data-course-nav]');
  if (!node) throw new Error('Дерево курса в меню не найдено');
  return within(node as HTMLElement);
}


const lineLink = (variation: CourseVariation) =>
  menu().getByRole('link', { name: new RegExp(nameOf(variation)) });


function chapterLineLink(variation: CourseVariation): HTMLElement {
  const list = document.querySelector('article');
  if (!list) throw new Error('Список линий главы не найден');
  return within(list as HTMLElement).getByRole('link', { name: new RegExp(nameOf(variation)) });
}


function chapterFold(title: string) {
  return menu().getByRole('button', { name: new RegExp(title) });
}


function countChapterRequests(): () => readonly string[] {
  const requested: string[] = [];
  server.use(
    http.get('/api/v1/catalog/courses/:id/chapters/:chapterId', ({ params }) => {
      requested.push(String(params.chapterId));
      return HttpResponse.json({
        id: firstChapter.id,
        courseId: course.id,
        title: firstChapter.title,
        items: firstChapter.variations,
        page: 1,
        pageSize: 50,
        total: firstChapter.variations.length,
      } satisfies CourseChapterPage);
    }),
  );
  return () => requested;
}

describe('Страница главы курса: содержание, доска и дерево в меню', () => {
  it('без выбранной линии глава показывает видео и список линий, а не доску', async () => {
    
    await renderApp(courseChapterHref(course.id, firstChapter.id));

    
    expect(
      await screen.findByRole('heading', { name: firstChapter.title, level: 1 }),
    ).toBeInTheDocument();
    expect(screen.getByText(STR.video.titles.chapter)).toBeInTheDocument();
    
    await waitFor(() => expect(chapterLineLink(firstLine)).toBeInTheDocument());
    expect(chapterLineLink(secondLine)).toBeInTheDocument();

    
    expect(document.querySelector('[data-play-board]')).toBeNull();
  });

  it('дерево в меню показывает все главы раскрытыми и сворачивает их по кнопке', async () => {
    
    await renderApp(courseChapterHref(course.id, firstChapter.id));
    await screen.findByRole('heading', { name: firstChapter.title, level: 1 });

    
    expect(chapterFold(firstChapter.title)).toHaveAttribute('aria-expanded', 'true');
    expect(chapterFold(secondChapter.title)).toHaveAttribute('aria-expanded', 'true');
    
    await waitFor(() => expect(lineLink(firstLine)).toBeInTheDocument());
    expect(lineLink(secondLine)).toBeInTheDocument();
    const otherLine = secondChapter.variations[0];
    if (!otherLine) throw new Error('Во второй главе нет линий');
    await waitFor(() => expect(lineLink(otherLine)).toBeInTheDocument());

    
    fireEvent.click(chapterFold(secondChapter.title));

    
    expect(chapterFold(secondChapter.title)).toHaveAttribute('aria-expanded', 'false');
    expect(menu().queryByRole('link', { name: new RegExp(nameOf(otherLine)) })).toBeNull();
    expect(lineLink(firstLine)).toBeInTheDocument();
  });

  it('выбор линии из списка главы ставит её на доску и остаётся в адресе', async () => {
    
    await renderApp(courseChapterHref(course.id, firstChapter.id));
    await screen.findByRole('heading', { name: firstChapter.title, level: 1 });
    
    await waitFor(() => expect(chapterLineLink(secondLine)).toBeInTheDocument());

    
    fireEvent.click(chapterLineLink(secondLine));

    
    expect(await screen.findByRole('heading', { name: nameOf(secondLine) })).toBeInTheDocument();
    expect(window.location.pathname).toBe(courseChapterHref(course.id, firstChapter.id));
    expect(window.location.search).toBe(`?line=${secondLine.id}`);
    await waitFor(() => expect(lineLink(secondLine)).toHaveAttribute('aria-current', 'true'));
  });

  it('линию можно выбрать и из дерева меню: это тот же переход', async () => {
    
    await renderApp(courseChapterHref(course.id, firstChapter.id));
    await screen.findByRole('heading', { name: firstChapter.title, level: 1 });
    await waitFor(() => expect(lineLink(firstLine)).toBeInTheDocument());

    
    fireEvent.click(lineLink(secondLine));

    
    expect(await screen.findByRole('heading', { name: nameOf(secondLine) })).toBeInTheDocument();
    expect(window.location.search).toBe(`?line=${secondLine.id}`);
  });

  it('смена линии в дереве даёт чистый тренажёр: итог прежней не тянется', async () => {
    
    await renderApp(courseLineHref(course.id, firstChapter.id, firstLine.id));
    await screen.findByRole('heading', { name: nameOf(firstLine) });
    
    const keyMove = courseLine(firstLine, course.color)?.plies.find((ply) => ply.key);
    if (!keyMove) throw new Error('В линии нет ключевого хода');
    for (const square of [keyMove.uci.slice(0, 2), keyMove.uci.slice(2, 4)]) {
      const cell = document.querySelector(`[data-square="${square}"]`);
      if (!cell) throw new Error(`Клетка ${square} не найдена на доске`);
      fireEvent.click(cell);
    }
    await screen.findByText(STR.trainer.doneTitle);

    
    fireEvent.click(lineLink(secondLine));

    
    expect(await screen.findByRole('heading', { name: nameOf(secondLine) })).toBeInTheDocument();
    expect(screen.queryByText(STR.trainer.doneTitle)).toBeNull();
  });

  it('ссылка с `?line=` открывает нужную линию сразу', async () => {
    
    await renderApp(courseLineHref(course.id, firstChapter.id, secondLine.id));

    
    expect(await screen.findByRole('heading', { name: nameOf(secondLine) })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: nameOf(firstLine) })).toBeNull();
  });

  it('видео линии идёт первым блоком панели и играет на месте', async () => {
    
    await renderApp(courseLineHref(course.id, firstChapter.id, firstLine.id));
    await screen.findByRole('heading', { name: nameOf(firstLine) });

    
    
    
    const panel = document.querySelector<HTMLElement>('[data-play-panel]');
    const title = screen.getByText(STR.video.titles.line);
    expect(panel?.firstElementChild).toContainElement(title);
    const list = document.querySelector('[data-move-list]');
    expect(list).not.toBeNull();
    expect(
      (title as HTMLElement).compareDocumentPosition(list as HTMLElement) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).not.toBe(0);

    
    
    
    const layout = document.querySelector<HTMLElement>('[data-play-layout]');
    const columns = [...(layout?.classList ?? [])].find((name) =>
      name.startsWith('lg:grid-cols-['),
    );
    expect(columns).toContain('minmax(22rem,50%)');
    expect(document.querySelector('video')).toBeNull();

    
    fireEvent.click(screen.getByRole('button', { name: STR.video.watch }));

    
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(document.querySelector('video')).not.toBeNull();
  });

  it('выход «К курсу» ведёт шагом наверх — к главам курса', async () => {
    
    await renderApp(courseChapterHref(course.id, firstChapter.id));
    await screen.findByRole('heading', { name: firstChapter.title, level: 1 });

    
    fireEvent.click(menu().getByRole('link', { name: STR.course.backToCourse }));

    
    
    expect(window.location.pathname).toBe(courseHref(course.id));
    expect(
      await screen.findByRole('link', {
        name: `${STR.course.openChapter}: ${firstChapter.title}`,
      }),
    ).toBeInTheDocument();
    expect(document.querySelector('[data-course-nav]')).toBeNull();
    expect(screen.getByRole('link', { name: STR.nav.catalog })).toBeInTheDocument();
  });

  it('главы нет в курсе: говорим прямо, её линий не запрашиваем', async () => {
    
    const requested = countChapterRequests();
    const unknownChapterId = '00000000-0000-4000-8000-000000000000';

    
    await renderApp(courseChapterHref(course.id, unknownChapterId));

    
    expect(await screen.findByText(STR.course.chapterNotFoundTitle)).toBeInTheDocument();
    expect(menu().getByRole('link', { name: STR.course.backToCourse })).toBeInTheDocument();
    
    
    expect(requested()).not.toContain(unknownChapterId);
  });

  it('глава без линий: строка вместо доски, выход к курсу остаётся', async () => {
    
    server.use(
      http.get('/api/v1/catalog/courses/:id/chapters/:chapterId', () =>
        HttpResponse.json({
          id: firstChapter.id,
          courseId: course.id,
          title: firstChapter.title,
          items: [],
          page: 1,
          pageSize: 50,
          total: 0,
        } satisfies CourseChapterPage),
      ),
    );

    
    await renderApp(courseChapterHref(course.id, firstChapter.id));

    
    
    expect((await screen.findAllByText(STR.course.emptyLines)).length).toBeGreaterThan(0);
    expect(document.querySelector('[data-play-board]')).toBeNull();
    expect(menu().getByRole('link', { name: STR.course.backToCourse })).toBeInTheDocument();
  });

  it('закрытый курс: мягкий гейт вместо главы и ни одного запроса линий (FREE)', async () => {
    
    const requested = countChapterRequests();

    
    await renderApp(courseChapterHref(premiumCourse.id, firstChapter.id), { as: 'free' });

    
    expect(await screen.findByText(STR.course.premiumGateTitle)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: STR.course.premiumGateCta })).toBeInTheDocument();
    expect(document.querySelector('[data-play-board]')).toBeNull();
    expect(menu().queryByRole('link', { name: new RegExp(nameOf(firstLine)) })).toBeNull();
    
    expect(requested()).toEqual([]);
  });
});
