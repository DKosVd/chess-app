import { HttpResponse, http } from 'msw';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { HTTP_STATUS } from '@/constants';
import { ROUTES } from '@/routes';
import { renderApp } from '@/test/render-app';
import { server } from '@/test/setup-tests';
import { STR } from '@/ui/strings';


describe('Каталог: заголовки и состояния', () => {
  it('витрина каталога называет страницу заголовком первого уровня', async () => {
    
    await renderApp(ROUTES.catalog);

    
    expect(
      await screen.findByRole('heading', { level: 1, name: STR.catalog.title }),
    ).toBeInTheDocument();
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
  });

  it('«материал не найден» остаётся страницей с именем, а не пустым экраном', async () => {
    
    await renderApp('/catalog/ideas/нет-такого-материала');

    
    expect(
      await screen.findByRole('heading', { level: 1, name: STR.catalog.notFoundTitle }),
    ).toBeInTheDocument();
    expect(screen.getByText(STR.catalog.notFoundText)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: STR.catalog.backToCatalog })).toBeInTheDocument();
  });

  it('сбой списка даёт повтор, и повтор возвращает карточки', async () => {
    
    let attempts = 0;
    server.use(
      http.get('/api/v1/catalog/courses', () => {
        attempts += 1;
        return attempts === 1
          ? HttpResponse.json({ detail: 'Internal' }, { status: HTTP_STATUS.BAD_REQUEST })
          : undefined;
      }),
    );

    
    await renderApp(ROUTES.catalog);

    
    expect(await screen.findByText(STR.catalog.errorLoad)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: STR.common.retry })).toBeInTheDocument();
    
    expect(screen.queryByRole('link', { name: STR.catalog.backToCatalog })).not.toBeInTheDocument();

    
    await userEvent.click(screen.getByRole('button', { name: STR.common.retry }));

    
    expect(
      await screen.findByRole('heading', { level: 1, name: STR.catalog.title }),
    ).toBeInTheDocument();
    expect(attempts).toBeGreaterThan(1);
  });
});
