import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ROUTES } from '@/routes';
import { renderApp } from '@/test/render-app';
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
});
