import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { HttpResponse, http } from 'msw';
import { describe, expect, it } from 'vitest';
import { HTTP_STATUS } from '@/constants';
import { queryClient } from '@/lib/query-client';
import { ROUTES } from '@/routes';
import { renderApp } from '@/test/render-app';
import { server } from '@/test/setup-tests';
import { appStorageKeys } from '@/test/storage';
import { STR } from '@/ui/strings';




async function logout() {
  const user = userEvent.setup();
  await renderApp(ROUTES.home);
  await screen.findByRole('heading', { level: 1, name: STR.nav.home });
  await user.click(screen.getByRole('button', { name: STR.nav.logout }));
}

describe('Авторизация: выход', () => {
  it('выход возвращает гостевое меню и чистит профиль', async () => {
    
    await logout();

    
    expect(await screen.findByRole('button', { name: STR.auth.loginSubmit })).toBeInTheDocument();
    await waitFor(() => expect(window.location.pathname).toBe(ROUTES.login));
    expect(screen.getByRole('link', { name: STR.auth.toRegister })).toBeInTheDocument();
    expect(screen.queryByRole('complementary')).toBeNull();
    expect(screen.queryByRole('button', { name: STR.nav.logout })).not.toBeInTheDocument();
    
    expect(screen.queryByRole('link', { name: new RegExp(STR.auth.tierAria) })).toBeNull();
    
    expect(appStorageKeys()).toEqual([]);
  });

  it('выход забывает и кэш серверных ответов, а не только стор', async () => {
    
    const user = userEvent.setup();
    await renderApp(ROUTES.home);
    await screen.findByRole('heading', { level: 1, name: STR.nav.home });
    queryClient.setQueryData(['probe'], { secret: 'old-user' });

    
    await user.click(screen.getByRole('button', { name: STR.nav.logout }));

    
    await waitFor(() => expect(queryClient.getQueryData(['probe'])).toBeUndefined());
  });

  it('выход срабатывает, даже если сервер отказал', async () => {
    
    server.use(
      http.post('/api/v1/auth/logout', () =>
        HttpResponse.json({ detail: 'Internal' }, { status: HTTP_STATUS.BAD_REQUEST }),
      ),
    );

    
    await logout();

    
    expect(await screen.findByRole('button', { name: STR.auth.loginSubmit })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: STR.nav.logout })).not.toBeInTheDocument();
  });

  it('сломанный профиль не выкидывает из сессии', async () => {
    
    server.use(
      http.get('/api/v1/profile', () =>
        HttpResponse.json({ detail: 'Internal' }, { status: HTTP_STATUS.BAD_REQUEST }),
      ),
    );

    
    await renderApp(ROUTES.home);

    
    expect(await screen.findByText(STR.access.errorTitle)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: STR.nav.logout })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: STR.auth.loginSubmit })).not.toBeInTheDocument();
  });
});
