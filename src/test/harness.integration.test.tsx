import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ROUTES } from '@/routes';
import { STR } from '@/ui/strings';
import { renderApp } from './render-app';


describe('Тестовый каркас', () => {
  it('показывает главную авторизованному LITE-игроку', async () => {
    
    await renderApp(ROUTES.home);

    
    expect(
      await screen.findByRole('heading', { name: new RegExp(STR.home.title, 'i') }),
    ).toBeInTheDocument();
  });

  it('уводит гостя с приватного маршрута на страницу входа', async () => {
    
    await renderApp(ROUTES.review, { as: null });

    
    expect(await screen.findByText(STR.auth.loginTitle)).toBeInTheDocument();
  });
});
