import { fireEvent, screen, waitFor } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';
import { ROUTES } from '@/routes';
import { server } from '@/test/setup-tests';
import { renderApp } from '@/test/render-app';
import { STR } from '@/ui/strings';


describe('Ревью, челлендж, статистика', () => {
  it('ревью: сбой старта пересмотра не оставляет вечный загрузчик', async () => {
    
    server.use(http.post('/api/v1/review/start', () => new HttpResponse(null, { status: 500 })));
    await renderApp(ROUTES.review);

    
    const button = await screen.findByRole('button', { name: /Начать пересмотр/ });
    await waitFor(() => expect(button).toBeEnabled());
    fireEvent.click(button);

    
    expect(await screen.findByText(STR.session.startError)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Начать пересмотр/ })).toBeInTheDocument();
  });

  it('ревью: группа фильтров названа по делу', async () => {
    
    await renderApp(ROUTES.review);

    
    expect(await screen.findByRole('group', { name: STR.review.filtersLabel })).toBeInTheDocument();
  });

  it('челлендж: цена старта (таймер пойдёт сразу) стоит до кнопки', async () => {
    
    await renderApp(ROUTES.challenge);

    
    const price = await screen.findByText(STR.challenge.startPrice);
    const button = screen.getByRole('button', { name: STR.challenge.start });
    expect(price.compareDocumentPosition(button) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it('статистика: карточки — заголовки второго уровня', async () => {
    
    await renderApp(ROUTES.stats);

    
    const headings = await screen.findAllByRole('heading', { level: 2 });
    expect(headings.map((heading) => heading.textContent)).toEqual(
      expect.arrayContaining([STR.stats.ratingTitle]),
    );
  });
});
