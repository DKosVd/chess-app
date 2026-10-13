import { fireEvent, screen, waitFor } from '@testing-library/react';
import { HttpResponse, http } from 'msw';
import { describe, expect, it } from 'vitest';
import type { CourseCardPage } from '@/api/catalog';
import { CATALOG_COURSE_CARDS } from '@/mocks/data/catalog';
import { renderApp } from '@/test/render-app';
import { server } from '@/test/setup-tests';
import { STR } from '@/ui/strings';
import { COURSE_PAGE_SIZE } from '@/features/catalog/constants';



const PAGE_SIZE = COURSE_PAGE_SIZE;
const ALL_CARDS = CATALOG_COURSE_CARDS.filter((course) => course.status === 'PUBLISHED');


const pageLabel = (page: number, totalPages: number) =>
  `${STR.common.pagerPage} ${page} ${STR.common.pagerOf} ${totalPages}`;


function stubTwoPages(pageSize = PAGE_SIZE) {
  server.use(
    http.get('/api/v1/catalog/courses', ({ request }) => {
      const params = new URL(request.url).searchParams;
      const page = Math.max(1, Number(params.get('page') ?? 1));
      const start = (page - 1) * pageSize;
      const body: CourseCardPage = {
        items: ALL_CARDS.slice(start, start + pageSize),
        page,
        pageSize,
        total: ALL_CARDS.length,
      };
      return HttpResponse.json(body);
    }),
  );
}

describe('Каталог: пагинация курсов', () => {
  it('одна страница — пагинации нет', async () => {
    
    await renderApp('/catalog', { as: 'lite' });
    await screen.findByText(ALL_CARDS[0].title);

    
    expect(
      screen.queryByRole('navigation', { name: STR.common.pagerLabel }),
    ).not.toBeInTheDocument();
  });

  it('две страницы: «Назад» зажата, «Вперёд» ведёт на вторую страницу', async () => {
    
    stubTwoPages(3);
    await renderApp('/catalog', { as: 'lite' });

    
    const pager = await screen.findByRole('navigation', { name: STR.common.pagerLabel });
    expect(screen.getByRole('button', { name: STR.common.prevPage })).toBeDisabled();
    expect(screen.getByRole('button', { name: STR.common.nextPage })).toBeEnabled();
    expect(pager).toHaveTextContent(pageLabel(1, 2));

    
    fireEvent.click(screen.getByRole('button', { name: STR.common.nextPage }));

    
    await waitFor(() =>
      expect(screen.getByRole('navigation', { name: STR.common.pagerLabel })).toHaveTextContent(
        pageLabel(2, 2),
      ),
    );
    expect(screen.getByRole('button', { name: STR.common.prevPage })).toBeEnabled();
    expect(screen.getByRole('button', { name: STR.common.nextPage })).toBeDisabled();
    
    expect(await screen.findByText(ALL_CARDS[3].title)).toBeInTheDocument();
    expect(screen.queryByText(ALL_CARDS[0].title)).not.toBeInTheDocument();
  });

  it('страница целиком из платных курсов: свой текст у FREE, пагинация на месте', async () => {
    
    const free = ALL_CARDS.filter((course) => !course.premium);
    const premium = ALL_CARDS.filter((course) => course.premium);
    server.use(
      http.get('/api/v1/catalog/courses', ({ request }) => {
        const page = Math.max(1, Number(new URL(request.url).searchParams.get('page') ?? 1));
        const body: CourseCardPage = {
          items: page === 1 ? free : premium,
          page,
          pageSize: free.length,
          total: ALL_CARDS.length,
        };
        return HttpResponse.json(body);
      }),
    );
    await renderApp('/catalog', { as: 'free' });
    await screen.findByText(free[0].title);

    
    fireEvent.click(screen.getByRole('button', { name: STR.common.nextPage }));

    
    expect(await screen.findByText(STR.catalog.emptyPage)).toBeInTheDocument();
    expect(screen.queryByText(STR.catalog.empty)).not.toBeInTheDocument();
    expect(screen.getByRole('navigation', { name: STR.common.pagerLabel })).toHaveTextContent(
      pageLabel(2, 2),
    );
  });
});
