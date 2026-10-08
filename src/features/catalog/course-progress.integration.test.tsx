import { fireEvent, screen, waitFor, within } from '@testing-library/react';
import { HttpResponse, http } from 'msw';
import { describe, expect, it } from 'vitest';
import { REQUIRED_ATTEMPTS_RANGE } from '@/api/catalog';
import { COURSE_PAGES } from '@/mocks/data/catalog';
import { server } from '@/test/setup-tests';
import { renderApp } from '@/test/render-app';
import { STR } from '@/ui/strings';
import { courseLine } from './course-line';
import { courseChapterHref, courseHref, courseLineHref } from './constants';
import { splitLineTitle } from './line-title';



const seededCourse = COURSE_PAGES.find(
  (page) => page.progress.percent > 0 && page.progress.variations.length > 0,
);
if (!seededCourse) throw new Error('В сидах нет курса с прогрессом');


const course = seededCourse;
const progress = seededCourse.progress;


const variations = course.chapters.flatMap((chapter) => chapter.variations);


const trained = progress.variations[0];
const trainedVariation = variations.find((variation) => variation.id === trained.variationId);
const trainedChapter = course.chapters.find((chapter) =>
  chapter.variations.some((variation) => variation.id === trained.variationId),
);
if (!trainedVariation || !trainedChapter) throw new Error('Вариация с прогрессом не найдена');


function hubCard() {
  const title = screen.getByText(course.title);
  const card = title.closest('li');
  if (!card) throw new Error('Карточка курса в каталоге не найдена');
  return within(card);
}


function menu(): ReturnType<typeof within> {
  const node = document.querySelector('[data-course-nav]');
  if (!node) throw new Error('Дерево курса в меню не найдено');
  return within(node as HTMLElement);
}


function expandMenu(): void {
  fireEvent.click(screen.getByRole('button', { name: STR.shell.toggle }));
}


function lineLink(variationId: string) {
  const variation = variations.find((candidate) => candidate.id === variationId);
  if (!variation) throw new Error(`Вариация ${variationId} не найдена в сидах курса`);
  return menu().getByRole('link', { name: new RegExp(splitLineTitle(variation.title).title) });
}

async function openCourse() {
  await renderApp(courseHref(course.id));
  return screen.findByRole('heading', { name: course.title, level: 1 });
}

describe('Прогресс курса: сервер — единственный источник', () => {
  it('карточка в каталоге показывает процент, который отдал сервер', async () => {
    
    await renderApp('/catalog');
    await screen.findByText(course.title);

    
    expect(hubCard().getByText(`${progress.percent}%`)).toBeInTheDocument();
    expect(hubCard().getByText(STR.catalog.card.trained)).toBeInTheDocument();
  });

  it('страница курса показывает тот же прогресс: число и шкала', async () => {
    
    await openCourse();

    
    expect(screen.getByText(STR.course.progressTitle)).toBeInTheDocument();
    expect(screen.getByText(`${progress.learned} / ${progress.total}`)).toBeInTheDocument();
  });

  it('прогресс на экране — из своей ручки, а не из копии в странице курса', async () => {
    
    
    server.use(
      http.get(`/api/v1/catalog/courses/${course.id}/progress`, () =>
        HttpResponse.json({ ...progress, learned: progress.total, percent: 100, due: 0 }),
      ),
    );

    
    await openCourse();

    
    function shownProgress(): string | undefined {
      const label = screen.getByText(STR.course.progressTitle);
      return label.parentElement?.lastElementChild?.textContent ?? undefined;
    }

    
    await waitFor(() => {
      expect(shownProgress()).toBe(`${progress.total} / ${progress.total}`);
    });
  });

  it('настройка повторения — в правой панели страницы курса: меняется и сохраняется', async () => {
    
    await openCourse();
    const track = await screen.findByRole('tablist', { name: STR.courseReview.settingsTitle });

    
    
    const aside = document.querySelector('[data-course-aside]');
    if (!aside) throw new Error('Боковая колонка страницы курса не найдена');
    expect(aside).toContainElement(track.parentElement);

    
    expect(within(track).getByRole('tab', { name: '2' })).toHaveAttribute('aria-selected', 'true');

    
    fireEvent.click(within(track).getByRole('tab', { name: '1' }));

    
    
    expect(await screen.findByText(STR.courseReview.settingsSaved)).toBeInTheDocument();
    expect(within(track).getByRole('tab', { name: '1' })).toHaveAttribute('aria-selected', 'true');
    expect(
      within(track)
        .getAllByRole('tab')
        .map((tab) => tab.textContent),
    ).toEqual(REQUIRED_ATTEMPTS_RANGE.map(String));
  });

  it('дерево главы помечает тренированную линию числом подходов с сервера', async () => {
    
    await renderApp(courseChapterHref(course.id, trainedChapter.id));
    await screen.findByRole('link', { name: new RegExp(trainedVariation.title) });
    expandMenu();

    
    expect(lineLink(trained.variationId)).toHaveTextContent(
      `${STR.course.statusTrained}: ${trained.trainedCount}`,
    );

    
    const untouched = variations.find((variation) => variation.id !== trained.variationId);
    if (!untouched) throw new Error('В курсе только одна вариация — сравнить не с чем');
    expect(lineLink(untouched.id)).not.toHaveTextContent(STR.course.statusTrained);
  });

  it('проход линии уходит на сервер репом: подходов становится больше', async () => {
    
    await renderApp(courseLineHref(course.id, trainedChapter.id, trained.variationId));
    await screen.findByRole('heading', { name: trainedVariation.title });
    
    expandMenu();

    
    const keyMove = courseLine(trainedVariation, course.color)?.plies.find((ply) => ply.key);
    if (!keyMove) throw new Error('В вариации нет ключевого хода');
    for (const square of [keyMove.uci.slice(0, 2), keyMove.uci.slice(2, 4)]) {
      const cell = document.querySelector(`[data-square="${square}"]`);
      if (!cell) throw new Error(`Клетка ${square} не найдена на доске`);
      fireEvent.click(cell);
    }
    await screen.findByText(STR.trainer.doneTitle);

    
    
    await waitFor(() =>
      expect(lineLink(trained.variationId)).toHaveTextContent(
        `${STR.course.statusTrained}: ${(trained.trainedCount ?? 0) + 1}`,
      ),
    );

    
    fireEvent.click(menu().getByRole('link', { name: STR.course.backToCourse }));

    
    
    await screen.findByRole('heading', { name: course.title, level: 1 });
    expect(screen.getByText(`${progress.learned} / ${progress.total}`)).toBeInTheDocument();
  });
});
