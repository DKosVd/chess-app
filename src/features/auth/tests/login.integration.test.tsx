import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { HttpResponse, http } from 'msw';
import { describe, expect, it } from 'vitest';
import { HTTP_STATUS } from '@/constants';
import { MOCK_TWO_FACTOR_CODE, setActiveMockUser } from '@/mocks/handlers/auth';
import { SEED_USERS } from '@/mocks/data/users';
import { ROUTES } from '@/routes';
import { PERSONAS } from '@/test/personas';
import { renderApp } from '@/test/render-app';
import { server } from '@/test/setup-tests';
import { appStorageKeys } from '@/test/storage';
import { STR } from '@/ui/strings';



type User = ReturnType<typeof userEvent.setup>;

const MFA_USER = SEED_USERS.find((user) => user.email === 'mfa@chess.local');
if (!MFA_USER) throw new Error('MFA-пользователь не найден в сидах');


async function submitLogin(user: User, email: string, password: string) {
  await user.type(screen.getByLabelText(STR.auth.emailLabel), email);
  await user.type(screen.getByLabelText(STR.auth.passwordLabel), password);
  await user.click(screen.getByRole('button', { name: STR.auth.loginSubmit }));
}


function alerts(): string[] {
  return screen.queryAllByRole('alert').map((node) => node.textContent?.trim() ?? '');
}


async function openLogin() {
  await renderApp(ROUTES.login, { as: null });
  await screen.findByText(STR.auth.loginTitle);
}

describe('Авторизация: вход', () => {
  it('пустая форма не уходит на сервер, а объясняет поля', async () => {
    
    const user = userEvent.setup();
    await openLogin();

    
    await user.click(screen.getByRole('button', { name: STR.auth.loginSubmit }));

    
    await waitFor(() => expect(alerts()).toEqual([STR.auth.errorRequired, STR.auth.errorRequired]));
    expect(window.location.pathname).toBe(ROUTES.login);
  });

  it('битый email объясняется до отправки', async () => {
    
    const user = userEvent.setup();
    await openLogin();

    
    await submitLogin(user, 'не email', PERSONAS.lite.password);

    
    expect(await screen.findByText(STR.auth.errorEmailFormat)).toBeInTheDocument();
  });

  it('неверный пароль — понятная ошибка вместо кода сервера', async () => {
    
    const user = userEvent.setup();
    await openLogin();

    
    await submitLogin(user, PERSONAS.lite.email, 'не тот пароль');

    
    expect(await screen.findByText(STR.auth.errorInvalidCredentials)).toBeInTheDocument();
    expect(screen.queryByRole('complementary')).toBeNull();
  });

  it('вход с 2FA: пароль не открывает приложение, код завершает сессию', async () => {
    
    const user = userEvent.setup();
    await openLogin();

    
    await submitLogin(user, MFA_USER.email, MFA_USER.password);

    
    expect(await screen.findByText(STR.auth.mfaTitle)).toBeInTheDocument();
    expect(window.location.pathname).toBe(ROUTES.login);
    expect(screen.queryByRole('complementary')).toBeNull();

    
    await user.type(screen.getByLabelText(STR.auth.mfaCodeLabel), MOCK_TWO_FACTOR_CODE);
    await user.click(screen.getByRole('button', { name: STR.auth.mfaSubmit }));

    
    expect(
      await screen.findByRole('heading', { name: new RegExp(STR.home.title, 'i') }),
    ).toBeInTheDocument();
  });

  it('ответ «нужен код» без challengeId — ошибка, а не пустая форма', async () => {
    
    const user = userEvent.setup();
    await openLogin();
    server.use(
      http.post('/api/v1/auth/login', () =>
        HttpResponse.json({ userId: MFA_USER.id, mfaRequired: true, challengeId: null }),
      ),
    );

    
    await submitLogin(user, MFA_USER.email, MFA_USER.password);

    
    expect(await screen.findByText(STR.auth.errorGeneric)).toBeInTheDocument();
    expect(window.location.pathname).toBe(ROUTES.login);
  });

  it('неверный код 2FA объясняется и не пускает дальше', async () => {
    
    const user = userEvent.setup();
    await openLogin();
    await submitLogin(user, MFA_USER.email, MFA_USER.password);

    
    await user.type(await screen.findByLabelText(STR.auth.mfaCodeLabel), '000000');
    await user.click(screen.getByRole('button', { name: STR.auth.mfaSubmit }));

    
    expect(await screen.findByText(STR.auth.mfaInvalid)).toBeInTheDocument();
    expect(window.location.pathname).toBe(ROUTES.login);
  });

  it('код 2FA можно запросить ещё раз', async () => {
    
    const user = userEvent.setup();
    await openLogin();
    await submitLogin(user, MFA_USER.email, MFA_USER.password);

    
    await user.click(await screen.findByRole('button', { name: STR.auth.mfaResend }));

    
    expect(await screen.findByText(STR.auth.mfaResent)).toBeInTheDocument();
  });

  it('сбой сервера не разваливает форму', async () => {
    
    const user = userEvent.setup();
    await openLogin();
    server.use(
      http.post('/api/v1/auth/login', () =>
        HttpResponse.json({ detail: 'Internal' }, { status: HTTP_STATUS.BAD_REQUEST }),
      ),
    );

    
    await submitLogin(user, PERSONAS.lite.email, PERSONAS.lite.password);

    
    expect(await screen.findByText(STR.auth.errorGeneric)).toBeInTheDocument();
    expect(screen.getByLabelText(STR.auth.emailLabel)).toHaveValue(PERSONAS.lite.email);
  });

  it('успешный вход открывает приложение и не оставляет токенов в браузере', async () => {
    
    const user = userEvent.setup();
    await openLogin();
    let sentEmail: string | null = null;
    server.use(
      http.post('/api/v1/auth/login', async ({ request }) => {
        const body = (await request.json()) as { email?: string };
        sentEmail = body.email ?? null;
        setActiveMockUser(PERSONAS.lite.userId);
        return HttpResponse.json({ userId: PERSONAS.lite.userId });
      }),
    );

    
    await submitLogin(user, `  ${PERSONAS.lite.email}  `, PERSONAS.lite.password);

    
    expect(
      await screen.findByRole('heading', { name: new RegExp(STR.home.title, 'i') }),
    ).toBeInTheDocument();
    expect(sentEmail).toBe(PERSONAS.lite.email);
    expect(screen.getByRole('button', { name: STR.nav.logout })).toBeInTheDocument();
    
    
    expect(screen.getByRole('link', { name: STR.shell.profile })).toHaveAttribute(
      'href',
      ROUTES.profile,
    );
    
    expect(appStorageKeys()).toEqual([]);
  });
});
