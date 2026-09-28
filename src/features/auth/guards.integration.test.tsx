import { render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ROUTES } from '@/routes';
import { renderApp } from '@/test/render-app';
import { STR } from '@/ui/strings';
import { useAuthStore } from './auth-store';
import { GuestOnly, RequireAuth } from './route-guards';



describe('Авторизация: гварды маршрутов', () => {
  it('гостя приватный маршрут отправляет на вход', async () => {
    
    await renderApp(ROUTES.trainingRoom, { as: null });

    
    expect(await screen.findByRole('button', { name: STR.auth.loginSubmit })).toBeInTheDocument();
    await waitFor(() => expect(window.location.pathname).toBe(ROUTES.login));
  });

  it('авторизованного форма входа уже не интересует', async () => {
    
    await renderApp(ROUTES.login);

    
    expect(await screen.findByText(STR.home.title)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: STR.auth.loginSubmit })).not.toBeInTheDocument();
  });

  it('пока сессия восстанавливается, показываем скелет страницы, а не форму', () => {
    
    useAuthStore.setState({ status: 'loading', user: null });

    
    const { unmount } = render(
      <RequireAuth>
        <p>Приватная страница</p>
      </RequireAuth>,
    );
    expect(document.querySelectorAll('[aria-busy="true"]')).toHaveLength(1);
    expect(screen.queryByText('Приватная страница')).not.toBeInTheDocument();
    unmount();

    render(
      <GuestOnly>
        <p>Форма входа</p>
      </GuestOnly>,
    );

    
    expect(document.querySelectorAll('[aria-busy="true"]')).toHaveLength(1);
    expect(screen.queryByText('Форма входа')).not.toBeInTheDocument();
  });
});
