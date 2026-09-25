import { fireEvent, screen, waitFor, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { COURSE_PAGES } from '@/mocks/data/catalog';
import { DEMO_VIDEO_URL } from '@/mocks/data/videos';
import { renderApp } from '@/test/render-app';
import { STR } from '@/ui/strings';
import { courseHref } from './constants';


vi.mock('react-player', () => import('@/test/video-player-mock'));



const multiChapterCourse = COURSE_PAGES.find((page) => page.chapters.length > 1);
if (!multiChapterCourse) throw new Error('В сидах нет курса с несколькими главами');

const [firstChapter, secondChapter] = multiChapterCourse.chapters;
if (!firstChapter || !secondChapter) throw new Error('У курса меньше двух глав');


const courseWithoutVideo = COURSE_PAGES.find((page) => !page.videoId);
if (!courseWithoutVideo) throw new Error('В сидах все курсы с видео');


const chapterTab = (title: string) => screen.getByRole('button', { name: new RegExp(title) });

describe('Страница курса: главы и линии', () => {
  it('открывает первую главу и показывает её линии, а не весь курс', async () => {
    
    await renderApp(courseHref(multiChapterCourse.id));

    
    expect(
      await screen.findByRole('group', { name: STR.course.chaptersLabel }),
    ).toBeInTheDocument();
    expect(chapterTab(firstChapter.title)).toHaveAttribute('aria-pressed', 'true');

    
    expect(await screen.findByText(firstChapter.variations[0].title)).toBeInTheDocument();
  });

  it('переключение главы грузит её линии, а не оставляет старые', async () => {
    
    await renderApp(courseHref(multiChapterCourse.id));
    await screen.findByText(firstChapter.variations[0].title);

    
    fireEvent.click(chapterTab(secondChapter.title));

    
    expect(chapterTab(secondChapter.title)).toHaveAttribute('aria-pressed', 'true');
    expect(await screen.findByText(secondChapter.variations[0].title)).toBeInTheDocument();
    expect(screen.queryByText(firstChapter.variations[0].title)).not.toBeInTheDocument();
  });

  it('возврат из тренажёра оставляет выбранную главу', async () => {
    
    await renderApp(courseHref(multiChapterCourse.id));
    await screen.findByText(firstChapter.variations[0].title);
    fireEvent.click(chapterTab(secondChapter.title));
    const title = await screen.findByText(secondChapter.variations[0].title);
    const row = title.closest('li');
    if (!row) throw new Error('Строка линии не найдена');
    fireEvent.click(within(row).getByRole('button', { name: STR.course.train }));
    await screen.findByRole('heading', { name: secondChapter.variations[0].title });

    
    fireEvent.click(await screen.findByRole('button', { name: STR.trainer.backToVariations }));

    
    expect(chapterTab(secondChapter.title)).toHaveAttribute('aria-pressed', 'true');
    expect(await screen.findByText(secondChapter.variations[0].title)).toBeInTheDocument();
  });

  it('тренировка открывается на линии выбранной главы', async () => {
    
    await renderApp(courseHref(multiChapterCourse.id));
    await screen.findByText(firstChapter.variations[0].title);
    fireEvent.click(chapterTab(secondChapter.title));
    const title = await screen.findByText(secondChapter.variations[0].title);

    
    const row = title.closest('li');
    if (!row) throw new Error('Строка линии не найдена');
    fireEvent.click(within(row).getByRole('button', { name: STR.course.train }));

    
    expect(
      await screen.findByRole('heading', { name: secondChapter.variations[0].title }),
    ).toBeInTheDocument();
  });

  it('мета курса уходит в столбец рядом с доской, пока открыт тренажёр', async () => {
    
    await renderApp(courseHref(multiChapterCourse.id));
    const listHeading = await screen.findByRole('heading', {
      name: multiChapterCourse.title,
      level: 1,
    });
    expect(listHeading.closest('[data-play-meta]')).toBeNull();

    
    await screen.findByText(firstChapter.variations[0].title);
    fireEvent.click(chapterTab(secondChapter.title));
    const title = await screen.findByText(secondChapter.variations[0].title);
    const row = title.closest('li');
    if (!row) throw new Error('Строка линии не найдена');
    fireEvent.click(within(row).getByRole('button', { name: STR.course.train }));

    
    const heading = screen.getByRole('heading', { name: multiChapterCourse.title, level: 1 });
    const meta = heading.closest('[data-play-meta]');
    expect(meta).not.toBeNull();
    expect(meta).toContainElement(screen.getByText(STR.course.progressTitle));
    expect(meta).toContainElement(
      screen.getByRole('heading', { name: secondChapter.variations[0].title }),
    );
    
    expect(
      heading.compareDocumentPosition(
        screen.getByRole('heading', { name: secondChapter.variations[0].title }),
      ),
    ).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
  });

  it('показывает видео курса и открытой главы, когда контракт дал ссылки', async () => {
    
    await renderApp(courseHref(multiChapterCourse.id));

    
    expect(await screen.findByText(STR.video.titles.course)).toBeInTheDocument();
    expect(await screen.findByText(STR.video.titles.chapter)).toBeInTheDocument();
    await waitFor(() =>
      expect(
        screen.getAllByTestId('video-player').map((el) => el.getAttribute('data-src')),
      ).toEqual([DEMO_VIDEO_URL, DEMO_VIDEO_URL]),
    );
  });

  it('у курса без ссылки плеера нет: пустого блока «видео» не бывает', async () => {
    
    await renderApp(courseHref(courseWithoutVideo.id));

    
    expect(
      await screen.findByRole('heading', { name: courseWithoutVideo.title }),
    ).toBeInTheDocument();
    expect(screen.queryByText(STR.video.titles.course)).not.toBeInTheDocument();
    expect(screen.queryByTestId('video-player')).not.toBeInTheDocument();
  });
});
