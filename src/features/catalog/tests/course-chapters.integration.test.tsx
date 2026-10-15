import { fireEvent, screen, waitFor, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { COURSE_PAGES } from '@/mocks/data/catalog';
import { renderApp } from '@/test/render-app';
import { videoSrcs } from '@/test/video';
import { STR } from '@/ui/strings';
import { courseChapterHref, courseHref, courseLineHref } from '@/features/catalog/constants';



const multiChapterCourse = COURSE_PAGES.find((page) => page.chapters.length > 1);
if (!multiChapterCourse) throw new Error('В сидах нет курса с несколькими главами');

const [firstChapter, secondChapter] = multiChapterCourse.chapters;
if (!firstChapter || !secondChapter) throw new Error('У курса меньше двух глав');


const courseWithoutVideo = COURSE_PAGES.find((page) => !page.video);
if (!courseWithoutVideo) throw new Error('В сидах все курсы с видео');


const chapterLink = (title: string) =>
  screen.getByRole('link', { name: `${STR.course.openChapter}: ${title}` });


function menu(): ReturnType<typeof within> {
  const node = document.querySelector('[data-course-nav]');
  if (!node) throw new Error('Дерево курса в меню не найдено');
  return within(node as HTMLElement);
}
describe('Страница курса: главы карточками', () => {
  it('карточки глав идут вдвое плотнее: в ряд входит вдвое больше', async () => {
    
    await renderApp(courseHref(multiChapterCourse.id));
    await screen.findByRole('heading', { name: STR.course.chaptersLabel, level: 2 });

    
    
    
    
    const grid = chapterLink(firstChapter.title).closest('ul');
    expect(grid?.className).toContain('lg:grid-cols-3');
    expect(grid?.className).toContain('xl:grid-cols-4');
    expect(grid?.className).toContain('gap-3');
    const body = [...chapterLink(firstChapter.title).querySelectorAll('div')].map(
      (node) => node.className,
    );
    expect(body.some((name) => name.includes('px-3 pt-3'))).toBe(true);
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

    
    expect(menu().getByRole('link', { name: STR.course.backToCourse })).toBeInTheDocument();
    await waitFor(() =>
      expect(menu().getByRole('link', { name: new RegExp(line.title) })).toHaveAttribute(
        'href',
        courseLineHref(multiChapterCourse.id, secondChapter.id, line.id),
      ),
    );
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
