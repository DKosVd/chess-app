import { fireEvent, screen, waitFor } from '@testing-library/react';
import { HttpResponse, http } from 'msw';
import { describe, expect, it } from 'vitest';
import type { CourseCardPage } from '@/api/catalog';
import { CATALOG_COURSE_CARDS } from '@/mocks/data/catalog';
import { DEMO_COVER_ODD_URL, DEMO_COVER_URL, demoCover } from '@/mocks/data/videos';
import { playableMediaUrl } from '@/lib/media-url';


const COVER_SRC = playableMediaUrl(DEMO_COVER_URL) ?? DEMO_COVER_URL;
import { ROUTES } from '@/routes';
import { COURSE_PAGE_SIZE, courseHref } from '@/features/catalog/constants';
import { renderApp } from '@/test/render-app';
import { server } from '@/test/setup-tests';




function imageSrcs(): (string | null)[] {
  return Array.from(document.querySelectorAll('img')).map((img) => img.getAttribute('src'));
}


function coverBands(): string[] {
  return Array.from(document.querySelectorAll('[data-cover]')).map(
    (band) => band.getAttribute('data-cover') ?? '',
  );
}


const withCover = CATALOG_COURSE_CARDS.find((course) => Boolean(course.cover));
const withMediaPath = CATALOG_COURSE_CARDS.find((course) =>
  (course.coverUrl ?? '').startsWith('/api/v1/media/'),
);
if (!withCover || !withMediaPath) throw new Error('В сидах нет курсов с обложками');

describe('Каталог: обложки', () => {
  it('обложка курса видна на карточке списка', async () => {
    
    await renderApp(ROUTES.catalog, { as: 'lite' });
    await screen.findByText(withCover.title);

    
    expect(imageSrcs()).toContain(COVER_SRC);
  });

  it('картинка просится в режиме CORS: иначе чужая обложка не загрузится', async () => {
    
    await renderApp(ROUTES.catalog, { as: 'lite' });
    await screen.findByText(withCover.title);

    
    
    
    const image = document.querySelector<HTMLImageElement>(`img[src="${COVER_SRC}"]`);
    expect(image).toHaveAttribute('crossorigin', 'anonymous');
  });

  it('путь метаданных в старой строке: адрес спрашивают у сервера, а не рисуют его', async () => {
    
    const servedUrl = playableMediaUrl('https://cdn.example/media-cover.jpg') ?? '';
    server.use(http.get('/api/v1/media/:id', () => HttpResponse.json({ ...demoCover(servedUrl) })));

    
    await renderApp(ROUTES.catalog, { as: 'lite' });
    await screen.findByText(withMediaPath.title);

    
    await waitFor(() => expect(imageSrcs()).toContain(servedUrl));
    expect(imageSrcs()).not.toContain(withMediaPath.coverUrl);
  });

  it('протухший адрес метаданных: после отказа просим свежий и рисуем его', async () => {
    
    
    const stale = playableMediaUrl('https://cdn.example/stale.jpg') ?? '';
    const fresh = playableMediaUrl('https://cdn.example/fresh.jpg') ?? '';
    let calls = 0;
    server.use(
      http.get('/api/v1/media/:id', () => {
        calls += 1;
        return HttpResponse.json({ ...demoCover(calls === 1 ? stale : fresh) });
      }),
    );

    
    await renderApp(ROUTES.catalog, { as: 'lite' });
    await screen.findByText(withMediaPath.title);
    const staleImage = await waitFor(() => {
      const image = document.querySelector<HTMLImageElement>(`img[src="${stale}"]`);
      expect(image).not.toBeNull();
      return image as HTMLImageElement;
    });

    
    fireEvent.error(staleImage);

    
    await waitFor(() => expect(imageSrcs()).toContain(fresh));
    expect(calls).toBe(2);
  });

  it('битая картинка исчезает: пустого прямоугольника не остаётся', async () => {
    
    await renderApp(ROUTES.catalog, { as: 'lite' });
    await screen.findByText(withCover.title);
    
    
    const card = document.querySelector<HTMLElement>('[data-cover]')?.closest('li');
    const image = card?.querySelector<HTMLImageElement>(`img[src="${COVER_SRC}"]`);
    expect(image).not.toBeNull();

    
    fireEvent.error(image as HTMLImageElement);

    
    await waitFor(() => expect(card?.querySelector(`img[src="${COVER_SRC}"]`)).toBeNull());
    expect(card?.querySelector('[data-cover]')?.getAttribute('data-cover')).toBe('empty');
    expect(coverBands()).toContain('empty');
  });

  it('обложка не по канону: кадр держит 4:3, а картинка показывается целиком', async () => {
    
    
    const odd = { ...withCover, cover: demoCover(DEMO_COVER_ODD_URL), coverUrl: null };
    server.use(
      http.get('/api/v1/catalog/courses', () =>
        HttpResponse.json({
          items: [odd],
          page: 1,
          pageSize: COURSE_PAGE_SIZE,
          total: 1,
        } satisfies CourseCardPage),
      ),
    );

    
    await renderApp(ROUTES.catalog, { as: 'lite' });
    await screen.findByText(odd.title);

    
    const band = document.querySelector<HTMLElement>('[data-cover]');
    expect(band?.className).toContain('aspect-[4/3]');
    expect(band?.getAttribute('data-cover')).toBe('image');

    
    
    const image = band?.querySelector('img');
    const classes = (image?.className ?? '').split(/\s+/);
    expect(classes).toContain('object-contain');
    expect(classes).not.toContain('object-cover');
    
    
    expect(classes).toContain('h-auto');
    expect(classes).toContain('w-auto');
    expect(classes).toContain('max-h-full');
    expect(classes).toContain('max-w-full');
    expect(classes).not.toContain('h-full');
    expect(classes).not.toContain('w-full');

    
    
    expect(image?.className).toContain('rounded-md');
    expect(band?.className).not.toContain('bg-surface');
    expect(band?.querySelector('span')).toBeNull();
  });

  it('обложка курса стоит и в шапке страницы курса', async () => {
    
    await renderApp(courseHref(withCover.id), { as: 'lite' });
    await screen.findByRole('heading', { name: withCover.title });

    
    expect(imageSrcs()).toContain(COVER_SRC);
  });

  it('у материала без обложки картинки нет, но полоса остаётся', async () => {
    
    
    const bare = { ...withCover, cover: null, coverUrl: null };
    server.use(
      http.get('/api/v1/catalog/courses', () =>
        HttpResponse.json({
          items: [bare],
          page: 1,
          pageSize: COURSE_PAGE_SIZE,
          total: 1,
        } satisfies CourseCardPage),
      ),
    );

    
    await renderApp(ROUTES.catalog, { as: 'lite' });
    await screen.findByText(bare.title);

    
    
    expect(imageSrcs()).toEqual([]);
    expect(coverBands()).toEqual(['empty']);
  });

  it('полоса есть у каждой карточки в ряду — и с картинкой, и без', async () => {
    
    const [covered, other] = CATALOG_COURSE_CARDS;
    const bare = { ...other, cover: null, coverUrl: null };
    server.use(
      http.get('/api/v1/catalog/courses', () =>
        HttpResponse.json({
          items: [covered, bare],
          page: 1,
          pageSize: COURSE_PAGE_SIZE,
          total: 2,
        } satisfies CourseCardPage),
      ),
    );

    
    await renderApp(ROUTES.catalog, { as: 'lite' });
    await screen.findByText(covered.title);
    await screen.findByText(bare.title);

    
    expect(coverBands()).toEqual(['image', 'empty']);
  });
});
