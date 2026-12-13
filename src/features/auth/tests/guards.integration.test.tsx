import { render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Router } from 'wouter';
import { ROUTES } from '@/routes';
import { renderApp } from '@/test/render-app';
import { STR } from '@/ui/strings';
import { useAuthStore } from '@/features/auth/hooks/auth-store';
import { GuestOnly, RequireAuth } from '@/features/auth/components/route-guards';



describe('Авторизация: гварды маршрутов', () => {
  it('гостя приватный маршрут отправляет на вход', async () => {
    
    await renderApp(ROUTES.trainingRoom, { as: null });

    
    expect(await screen.findByRole('button', { name: STR.auth.loginSubmit })).toBeInTheDocument();
    await waitFor(() => expect(window.location.pathname).toBe(ROUTES.login));
    
    expect(new URLSearchParams(window.location.search).get('next')).toBe(ROUTES.trainingRoom);
  });

  it('после входа возвращает на защищённый адрес из next', async () => {
    
    await renderApp(`${ROUTES.login}?next=${encodeURIComponent(ROUTES.studies)}`);

    
    await waitFor(() => expect(window.location.pathname).toBe(ROUTES.studies));
    expect(screen.queryByRole('button', { name: STR.auth.loginSubmit })).not.toBeInTheDocument();
  });

  it('авторизованного форма входа уже не интересует', async () => {
    
    await renderApp(ROUTES.login);

    
    expect(
      await screen.findByRole('heading', { level: 1, name: STR.nav.home }),
    ).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: STR.auth.loginSubmit })).not.toBeInTheDocument();
  });

  it('пока сессия восстанавливается, показываем loader, а не форму', async () => {
    
    useAuthStore.setState({ status: 'loading', user: null });

    
    render(
      <Router ssrPath={ROUTES.stats}>
        <RequireAuth>
          <p>Приватная страница</p>
        </RequireAuth>
      </Router>,
    );

    
    expect(document.querySelectorAll('[aria-busy="true"]')).toHaveLength(1);
    expect(screen.queryByText('Приватная страница')).not.toBeInTheDocument();
  });

  it('гостевой маршрут ждёт то же ожидание, а не форму входа', async () => {
    
    useAuthStore.setState({ status: 'loading', user: null });

    
    render(
      <Router ssrPath={ROUTES.login}>
        <GuestOnly>
          <p>Форма входа</p>
        </GuestOnly>
      </Router>,
    );

    
    expect(document.querySelectorAll('[aria-busy="true"]')).toHaveLength(1);
    expect(screen.queryByText('Форма входа')).not.toBeInTheDocument();
  });
});
