import { fireEvent, screen, waitFor, within } from '@testing-library/react';
import { HttpResponse, http } from 'msw';
import { describe, expect, it } from 'vitest';
import { COURSE_PAGES } from '@/mocks/data/catalog';
import { server } from '@/test/setup-tests';
import { renderApp } from '@/test/render-app';
import { videoSrcs } from '@/test/video';
import { STR } from '@/ui/strings';
import {
  CHAPTER_PROGRESS_BOX,
  COURSE_DESCRIPTION_BOX,
  courseChapterHref,
  courseHref,
  courseLineHref,
} from '@/features/catalog/constants';



const multiChapterCourse = COURSE_PAGES.find((page) => page.chapters.length > 1);
if (!multiChapterCourse) throw new Error('В сидах нет курса с несколькими главами');

const [firstChapter, secondChapter] = multiChapterCourse.chapters;
if (!firstChapter || !secondChapter) throw new Error('У курса меньше двух глав');


const courseWithoutVideo = COURSE_PAGES.find((page) => !page.video);
if (!courseWithoutVideo) throw new Error('В сидах все курсы с видео');


const courseWithCover = COURSE_PAGES.find((page) => page.coverUrl?.startsWith('/demo/'));
if (!courseWithCover) throw new Error('В сидах нет курсов с обложкой');


const chapterLink = (title: string) =>
  screen.getByRole('link', { name: `${STR.course.openChapter}: ${title}` });


function menu(): ReturnType<typeof within> {
  const node = document.querySelector('[data-course-nav]');
  if (!node) throw new Error('Дерево курса в меню не найдено');
  return within(node as HTMLElement);
}
describe('Страница курса: главы карточками', () => {
  it('шапка курса: информация слева, обложка справа', async () => {
    
    await renderApp(courseHref(courseWithCover.id));
    const heading = await screen.findByRole('heading', {
      level: 1,
      name: courseWithCover.title,
    });

    
    const hero = heading.closest('div.grid') as HTMLElement;
    expect(hero.className).toContain('md:grid-cols-[minmax(0,1fr)_18rem]');
    expect(hero.firstElementChild?.contains(heading)).toBe(true);
    const cover = hero.querySelector('[data-cover]');
    expect(cover).not.toBeNull();
    expect(hero.lastElementChild).toBe(cover);
  });

  it('мета курса — шестью строками, цвет — фигурой короля', async () => {
    
    await renderApp(courseHref(multiChapterCourse.id));

    
    const kindLabel =
      STR.catalog.kindLabels[multiChapterCourse.kind as keyof typeof STR.catalog.kindLabels];
    expect(await screen.findByText(kindLabel)).toBeInTheDocument();
    expect(
      screen.getByText(`${STR.course.metaAuthor} — ${multiChapterCourse.authorName}`),
    ).toBeInTheDocument();
    expect(
      screen.getByText(`${multiChapterCourse.estimatedMinutes} ${STR.course.metaMinutes}`),
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        new RegExp(
          `^${multiChapterCourse.variationCount} .* · ${multiChapterCourse.chapterCount} `,
        ),
      ),
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        `${STR.course.metaLevel} — ${multiChapterCourse.ratingMin}–${multiChapterCourse.ratingMax}`,
      ),
    ).toBeInTheDocument();

    
    
    const color = screen.getByText(STR.catalog.colorLabels.BOTH).closest('li');
    expect(color?.querySelector('[data-figure="wK"]')).not.toBeNull();
    expect(color?.querySelector('[data-figure="bK"]')).not.toBeNull();
    expect(color?.querySelectorAll('svg[data-figure]')).toHaveLength(2);
    expect(screen.getByText(STR.catalog.colorLabels.BOTH)).toHaveClass('sr-only');
    
    
    expect(color?.querySelector('[data-figure="wK"]')?.closest('span.size-6')).not.toBeNull();
  });

  it('карточки глав без обложек: текстовый столбик на всю ширину карточки', async () => {
    
    await renderApp(courseHref(multiChapterCourse.id));
    await screen.findByRole('heading', { name: STR.course.chaptersLabel, level: 2 });

    
    
    
    const grid = chapterLink(firstChapter.title).closest('ul');
    expect(grid?.className).toContain('lg:grid-cols-2');
    expect(grid?.className).toContain('gap-4');

    
    
    
    const card = chapterLink(firstChapter.title).querySelector<HTMLElement>(
      'div[class*="flex-col"]',
    );
    expect(card).not.toBeNull();
    expect(card?.className).not.toContain('sm:flex-row');
    expect(chapterLink(firstChapter.title).querySelector('[data-cover]')).toBeNull();
    expect(chapterLink(firstChapter.title).querySelector('img')).toBeNull();

    
    
    
    expect(chapterLink(firstChapter.title).textContent).not.toContain('/*');
  });

  it('всё содержимое главы — один столбик: название, выучено, открыть главу', async () => {
    
    await renderApp(courseHref(multiChapterCourse.id));
    await screen.findByRole('heading', { name: STR.course.chaptersLabel, level: 2 });

    
    
    for (const chapter of [firstChapter, secondChapter]) {
      const link = chapterLink(chapter.title);
      const action = within(link).getByText(STR.course.openChapter);
      const column = action.parentElement as HTMLElement;

      expect(column.className).toContain('flex-col');
      
      const order = [...column.children].map((child) => child.textContent ?? '');
      const titleAt = order.findIndex((text) => text === chapter.title);
      const learnedAt = order.findIndex((text) => text.startsWith('Выучено'));
      const actionAt = order.findIndex((text) => text.startsWith(STR.course.openChapter));
      expect(titleAt).toBeGreaterThanOrEqual(0);
      expect(learnedAt).toBeGreaterThan(titleAt);
      expect(actionAt).toBeGreaterThan(learnedAt);
      
      expect(column.lastElementChild).toBe(action);

      
      expect(column.parentElement?.lastElementChild).toBe(column);

      
      expect(link.querySelector('[class*="mt-auto"]')).toBeNull();
    }
  });

  it('шкала выученного в карточке главы стоит в колонке, поэтому ширина у неё своя', async () => {
    
    await renderApp(courseHref(multiChapterCourse.id));
    await screen.findByRole('heading', { name: STR.course.chaptersLabel, level: 2 });

    
    
    const progress = within(chapterLink(firstChapter.title)).getByRole('progressbar');
    expect(progress.parentElement?.className).toContain(CHAPTER_PROGRESS_BOX);
  });

  it('настройки повторения стоят на уровне карточек глав, а не шапки курса', async () => {
    
    await renderApp(courseHref(multiChapterCourse.id));
    const chapters = await screen.findByRole('heading', {
      name: STR.course.chaptersLabel,
      level: 2,
    });

    
    
    
    const aside = document.querySelector('[data-course-aside]');
    
    
    const side = document.querySelector('[data-course-side]');
    const row = chapters.closest('section')?.parentElement;
    expect(aside).not.toBeNull();
    expect(side).not.toBeNull();
    expect(side).toContainElement(aside as HTMLElement);
    expect(row).not.toBeNull();
    expect(row).toContainElement(side as HTMLElement);
    expect(row?.className).toContain('lg:grid-cols-[minmax(0,1fr)_20rem]');

    
    
    const sections = [...(row?.children ?? [])];
    expect(sections.indexOf(chapters.closest('section') as Element)).toBeLessThan(
      sections.indexOf(side as Element),
    );
  });

  it('карточка главы говорит, сколько её линий выучено, а не только сколько их', async () => {
    
    
    server.use(
      http.get('/api/v1/catalog/courses/:id', () =>
        HttpResponse.json({
          ...multiChapterCourse,
          chapters: [firstChapter, secondChapter].map((chapter, index) => ({
            ...chapter,
            variations: [],
            variationCount: index === 0 ? 8 : 8,
            learnedCount: index === 0 ? 1 : 8,
          })),
        }),
      ),
    );

    
    await renderApp(courseHref(multiChapterCourse.id));
    await screen.findByRole('heading', { name: STR.course.chaptersLabel, level: 2 });

    
    
    expect(within(chapterLink(firstChapter.title)).getByText('Выучено 1 из 8')).toBeInTheDocument();
    expect(
      within(chapterLink(secondChapter.title)).getByText('Выучено 8 из 8'),
    ).toBeInTheDocument();

    
    
    const first = within(chapterLink(firstChapter.title)).getByRole('progressbar');
    expect(first).toHaveAttribute('aria-valuenow', '13');
    expect(first).toHaveAccessibleName('Выучено 1 из 8');
    expect(within(chapterLink(secondChapter.title)).getByRole('progressbar')).toHaveAttribute(
      'aria-valuenow',
      '100',
    );
  });

  it('без числа выученных шкалы нет: пустая полоса утверждала бы «не выучено ничего»', async () => {
    
    server.use(
      http.get('/api/v1/catalog/courses/:id', () =>
        HttpResponse.json({
          ...multiChapterCourse,
          chapters: [firstChapter, secondChapter].map((chapter) => ({
            ...chapter,
            variations: [],
            variationCount: 2,
          })),
        }),
      ),
    );

    
    await renderApp(courseHref(multiChapterCourse.id));
    await screen.findByRole('heading', { name: STR.course.chaptersLabel, level: 2 });

    
    expect(within(chapterLink(firstChapter.title)).getByText('2 вариации')).toBeInTheDocument();
    expect(within(chapterLink(firstChapter.title)).queryByRole('progressbar')).toBeNull();
  });

  it('повторение курса — акцентная карточка, а счётчик к повторению — плашкой', async () => {
    
    const withProgress = COURSE_PAGES.find((page) => page.progress.variations.length > 0);
    if (!withProgress) throw new Error('В сиде нет курса с прогрессом линий');

    
    await renderApp(courseHref(withProgress.id), { as: 'lite' });

    
    
    
    const repeat = await screen.findByText(STR.courseReview.title);
    const card = repeat.closest('div[class*="accent"]');
    expect(card?.className).toContain('bg-accent-soft');
    expect(card?.className).toContain('border-accent-edge');

    
    expect(within(card as HTMLElement).getByText(/^\d+ к повторению$/)).toBeInTheDocument();
  });

  it('три настройки повторения стоят в панели курса, каждая со своим именем', async () => {
    
    await renderApp(courseHref(multiChapterCourse.id), { as: 'lite' });

    
    
    for (const name of [STR.courseReview.settingsTitle, STR.courseReview.timingTitle]) {
      expect(await screen.findByRole('tablist', { name })).toBeInTheDocument();
    }
    expect(screen.getByLabelText(STR.courseReview.depthTitle)).toBeInstanceOf(HTMLSelectElement);
  });

  it('глубина самотеста — список 3…20 целиком, и любое число уходит на сервер', async () => {
    
    let stored: Record<string, unknown> = {
      requiredAttempts: 2,
      quizTiming: 'AFTER_LEARN',
      quizDepthMoves: null,
    };
    const bodies: Record<string, unknown>[] = [];
    server.use(
      http.get('/api/v1/catalog/courses/:id/settings', () => HttpResponse.json(stored)),
      http.put('/api/v1/catalog/courses/:id/settings', async ({ request }) => {
        stored = (await request.json()) as Record<string, unknown>;
        bodies.push(stored);
        return HttpResponse.json(stored);
      }),
    );

    
    await renderApp(courseHref(multiChapterCourse.id), { as: 'lite' });
    const depth = (await screen.findByLabelText(STR.courseReview.depthTitle)) as HTMLSelectElement;

    
    const values = [...depth.options].map((option) => option.value);
    expect(values[0]).toBe('full');
    expect(values).toHaveLength(19);
    expect(values).toContain('17');
    expect(values).toContain('3');
    expect(values).toContain('20');

    
    fireEvent.change(depth, { target: { value: '17' } });

    
    await waitFor(() => expect(bodies).toHaveLength(1));
    expect(bodies[0]).toEqual({
      requiredAttempts: 2,
      quizTiming: 'AFTER_LEARN',
      quizDepthMoves: 17,
    });
  });

  it('новые настройки самотеста не стирают друг друга при сохранении', async () => {
    
    let stored: Record<string, unknown> = {
      requiredAttempts: 2,
      quizTiming: 'AFTER_LEARN',
      quizDepthMoves: null,
    };
    const bodies: Record<string, unknown>[] = [];
    server.use(
      http.get('/api/v1/catalog/courses/:id/settings', () => HttpResponse.json(stored)),
      http.put('/api/v1/catalog/courses/:id/settings', async ({ request }) => {
        stored = (await request.json()) as Record<string, unknown>;
        bodies.push(stored);
        return HttpResponse.json(stored);
      }),
    );

    
    await renderApp(courseHref(multiChapterCourse.id), { as: 'lite' });
    const timing = await screen.findByRole('tablist', { name: STR.courseReview.timingTitle });
    fireEvent.click(
      within(timing).getByRole('tab', { name: STR.courseReview.timingOptions.IMMEDIATE }),
    );
    await waitFor(() => expect(bodies).toHaveLength(1));

    const depth = screen.getByLabelText(STR.courseReview.depthTitle);
    fireEvent.change(depth, { target: { value: '10' } });

    
    
    await waitFor(() => expect(bodies).toHaveLength(2));
    expect(bodies[0]).toEqual({
      requiredAttempts: 2,
      quizTiming: 'IMMEDIATE',
      quizDepthMoves: null,
    });
    expect(bodies[1]).toEqual({
      requiredAttempts: 2,
      quizTiming: 'IMMEDIATE',
      quizDepthMoves: 10,
    });
  });

  it('длинное описание курса обрезано и раскрывается кнопкой', async () => {
    
    
    const long =
      'Курс про форсированные линии: как считать вилки, связки и открытые нападения до конца, ' +
      'где искать промежуточный ход и почему выигрыш темпа важнее выигрыша материала, ' +
      'как не съесть отравленную пешку и когда жертва на f7 сильнее спокойного развития. ' +
      'Разберём типовые жертвы на f7, двойной удар конём, ловушки дебюта и защиту от них.';
    server.use(
      http.get('/api/v1/catalog/courses/:id', () =>
        HttpResponse.json({ ...multiChapterCourse, description: long }),
      ),
    );

    
    await renderApp(courseHref(multiChapterCourse.id));
    const more = await screen.findByRole('button', {
      name: STR.course.descriptionReadMore,
    });

    
    const text = screen.getByText(long);
    expect(COURSE_DESCRIPTION_BOX).toBe('line-clamp-2');
    expect(text.className).toContain(COURSE_DESCRIPTION_BOX);
    expect(more).toHaveAttribute('aria-expanded', 'false');
    expect(more).toHaveAttribute('aria-controls', text.id);

    
    await fireEvent.click(more);

    
    expect(screen.getByText(long).className).not.toContain(COURSE_DESCRIPTION_BOX);
    expect(screen.getByRole('button', { name: STR.course.descriptionCollapse })).toHaveAttribute(
      'aria-expanded',
      'true',
    );
  });

  it('показывает главы карточками-ссылками и ни одной линии курса', async () => {
    
    await renderApp(courseHref(multiChapterCourse.id));

    
    expect(
      await screen.findByRole('heading', { name: STR.course.chaptersLabel, level: 2 }),
    ).toBeInTheDocument();
    expect(chapterLink(firstChapter.title)).toBeInTheDocument();
    expect(chapterLink(secondChapter.title)).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: firstChapter.title, level: 3 })).toBeInTheDocument();

    
    expect(screen.getByRole('link', { name: STR.nav.catalog })).toBeInTheDocument();
    expect(document.querySelector('[data-course-nav]')).toBeNull();
    expect(document.querySelector('[data-play-board]')).toBeNull();
  });

  it('видео главы стоит сразу — не сворачивается и не прячется за превью', async () => {
    
    expect(firstChapter.video).toBeTruthy();

    
    await renderApp(courseChapterHref(multiChapterCourse.id, firstChapter.id));

    
    await waitFor(() => expect(videoSrcs().length).toBeGreaterThan(0));
    expect(screen.queryByText(STR.video.watch)).toBeNull();
    
    
    const subtitle = await screen.findByText(STR.video.titles.chapter);
    expect(subtitle.closest('details')).toBeNull();
  });

  it('карточка главы ведёт в главу: список линий, а не доска', async () => {
    
    await renderApp(courseHref(multiChapterCourse.id));

    
    fireEvent.click(
      await screen.findByRole('link', {
        name: `${STR.course.openChapter}: ${secondChapter.title}`,
      }),
    );

    
    expect(window.location.pathname).toBe(
      courseChapterHref(multiChapterCourse.id, secondChapter.id),
    );

    
    const line = secondChapter.variations[0];
    const heading = await screen.findByRole('heading', { name: secondChapter.title, level: 1 });
    const page = heading.closest('article');
    if (!page) throw new Error('Страница главы не найдена');
    
    await waitFor(() =>
      expect(within(page).getByRole('link', { name: new RegExp(line.title) })).toBeInTheDocument(),
    );
    
    expect(document.querySelector('[data-play-board]')).toBeNull();

    
    
    
    
    
    expect(screen.getByRole('button', { name: STR.shell.toggle })).toHaveAttribute(
      'aria-expanded',
      'true',
    );

    
    
    
    expect(menu().getByRole('link', { name: STR.course.backToChapters })).toBeInTheDocument();
    await waitFor(() =>
      expect(menu().getByRole('link', { name: new RegExp(line.title) })).toHaveAttribute(
        'href',
        courseLineHref(multiChapterCourse.id, secondChapter.id, line.id),
      ),
    );
  });

  it('в дереве курса освоенная линия отмечена галочкой, а не числом проходов', async () => {
    
    const learned = firstChapter.variations[0];
    if (!learned) throw new Error('У первой главы нет линий');

    
    await renderApp(courseChapterHref(multiChapterCourse.id, firstChapter.id));

    
    
    const link = await waitFor(() => menu().getByRole('link', { name: new RegExp(learned.title) }));
    expect(within(link).getByText(STR.catalog.card.learned)).toBeInTheDocument();
    expect(link.querySelector('.figure')).toBeNull();
  });

  it('интро курса стоит строкой: плеер не грузится, пока строку не раскрыли', async () => {
    
    await renderApp(courseHref(multiChapterCourse.id));
    const summary = await screen.findByText(STR.video.titles.course);

    
    expect(summary.closest('details')).not.toHaveAttribute('open');
    expect(videoSrcs()).toEqual([]);

    
    fireEvent.click(summary);

    
    expect(await screen.findByText(STR.video.watch)).toBeInTheDocument();
    expect(videoSrcs()).toEqual([]);
  });

  it('у курса без видео строки интро нет: пустого блока «видео» не бывает', async () => {
    
    await renderApp(courseHref(courseWithoutVideo.id));

    
    expect(
      await screen.findByRole('heading', { name: courseWithoutVideo.title, level: 1 }),
    ).toBeInTheDocument();
    expect(screen.queryByText(STR.video.titles.course)).not.toBeInTheDocument();
    expect(videoSrcs()).toEqual([]);
  });
});


describe('Страница курса: карточка настроек', () => {
  
  const aside = () => document.querySelector('[data-course-aside]') as HTMLElement;

  it('подписей под настройками нет — они спрятаны в подсказке «?»', async () => {
    
    await renderApp(courseHref(multiChapterCourse.id));
    await screen.findByRole('heading', { name: STR.course.chaptersLabel, level: 2 });

    
    
    expect(within(aside()).queryByText(STR.courseReview.settingsHint)).not.toBeInTheDocument();
    expect(within(aside()).queryByText(STR.courseReview.timingHint)).not.toBeInTheDocument();
    expect(within(aside()).queryByText(STR.courseReview.depthHint)).not.toBeInTheDocument();
    expect(
      within(aside()).getByRole('button', { name: STR.courseReview.settingsHelpTitle }),
    ).toBeInTheDocument();
  });

  it('«?» раскрывает расшифровку каждого режима — наведением и нажатием', async () => {
    
    await renderApp(courseHref(multiChapterCourse.id));
    await screen.findByRole('heading', { name: STR.course.chaptersLabel, level: 2 });
    const help = within(aside()).getByRole('button', {
      name: STR.courseReview.settingsHelpTitle,
    });

    
    
    
    fireEvent.click(help);

    
    const popover = await screen.findByRole('dialog', {
      name: STR.courseReview.settingsHelpTitle,
    });
    for (const text of [
      STR.courseReview.settingsTitle,
      STR.courseReview.settingsHint,
      STR.courseReview.timingTitle,
      STR.courseReview.timingHint,
      STR.courseReview.depthTitle,
      STR.courseReview.depthHint,
    ]) {
      expect(within(popover).getByText(text)).toBeInTheDocument();
    }
  });

  it('вход в книгу курса стоит под карточкой настроек, а не в ней', async () => {
    await renderApp(courseHref(multiChapterCourse.id));
    await screen.findByRole('heading', { name: STR.course.chaptersLabel, level: 2 });

    
    
    
    const card = aside();
    const side = document.querySelector('[data-course-side]') as HTMLElement;
    const settings = await within(card).findByRole('heading', {
      name: STR.courseReview.settingsSection,
      level: 2,
    });
    const link = within(side).getByRole('link', { name: STR.catalog.explorer.openLink });
    expect(within(card).queryByRole('link', { name: STR.catalog.explorer.openLink })).toBeNull();
    expect(settings.compareDocumentPosition(link) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });
});


describe('Страница курса: настройки на узком экране', () => {
  it('шестерёнка открывает настройки, дерево стоит рядом, слой закрывается', async () => {
    
    await renderApp(courseHref(multiChapterCourse.id));
    await screen.findByRole('heading', { name: STR.course.chaptersLabel, level: 2 });

    
    const gear = screen.getByRole('button', { name: STR.courseReview.settingsSection });
    expect(screen.getAllByRole('link', { name: STR.catalog.explorer.openLink }).length).toBe(2);

    
    fireEvent.click(gear);

    
    const dialog = await screen.findByRole('dialog');
    expect(
      within(dialog).getByRole('tablist', { name: STR.courseReview.settingsTitle }),
    ).toBeInTheDocument();
    expect(within(dialog).getByLabelText(STR.courseReview.depthTitle)).toBeInstanceOf(
      HTMLSelectElement,
    );

    
    fireEvent.click(within(dialog).getByRole('button', { name: STR.common.close }));

    
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
  });

  it('настройка применяется сразу и говорит, что запрос ушёл', async () => {
    
    let stored: Record<string, unknown> = {
      requiredAttempts: 2,
      quizTiming: 'AFTER_LEARN',
      quizDepthMoves: null,
    };
    server.use(
      http.get('/api/v1/catalog/courses/:id/settings', () => HttpResponse.json(stored)),
      http.put('/api/v1/catalog/courses/:id/settings', async ({ request }) => {
        const body = (await request.json()) as Record<string, unknown>;
        await new Promise((resolve) => setTimeout(resolve, 200));
        stored = body;
        return HttpResponse.json(stored);
      }),
    );

    await renderApp(courseHref(multiChapterCourse.id), { as: 'lite' });
    await screen.findByRole('heading', { name: STR.course.chaptersLabel, level: 2 });

    
    fireEvent.click(screen.getByRole('button', { name: STR.courseReview.settingsSection }));
    const dialog = await screen.findByRole('dialog');
    const attempts = within(dialog).getByRole('tablist', {
      name: STR.courseReview.settingsTitle,
    });
    fireEvent.click(within(attempts).getByRole('tab', { name: '3' }));

    
    await waitFor(() =>
      expect(within(attempts).getByRole('tab', { name: '3' })).toHaveAttribute(
        'aria-selected',
        'true',
      ),
    );
    expect(within(dialog).getByText(STR.courseReview.settingsSaving)).toBeInTheDocument();

    
    expect(await within(dialog).findByText(STR.courseReview.settingsSaved)).toBeInTheDocument();
  });
});
describe('Страница курса: заголовки настроек', () => {
  it('у каждой настройки видна своя подпись', async () => {
    
    await renderApp(courseHref(multiChapterCourse.id));
    await screen.findByRole('heading', { name: STR.course.chaptersLabel, level: 2 });
    const card = document.querySelector('[data-course-aside]') as HTMLElement;

    
    
    for (const title of [
      STR.courseReview.settingsTitle,
      STR.courseReview.timingTitle,
      STR.courseReview.depthTitle,
    ]) {
      expect(await within(card).findByText(title)).toBeInTheDocument();
    }
    expect(
      within(card).getByRole('tablist', { name: STR.courseReview.settingsTitle }),
    ).toBeInTheDocument();
    expect(within(card).getByLabelText(STR.courseReview.depthTitle)).toBeInstanceOf(
      HTMLSelectElement,
    );
  });
});
