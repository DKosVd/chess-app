import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { MOCK_TWO_FACTOR_CODE } from '@/mocks/handlers/auth';
import { ROUTES } from '@/routes';
import { PERSONAS } from '@/test/personas';
import { renderApp } from '@/test/render-app';
import { watchRequests } from '@/test/requests';
import { STR } from '@/ui/strings';



type User = ReturnType<typeof userEvent.setup>;


const NEW_EMAIL = 'new-player@chess.local';
const GOOD_PASSWORD = 'password123';


async function submitRegister(
  user: User,
  { email, password, name = '' }: { email: string; password: string; name?: string },
) {
  await user.type(screen.getByLabelText(STR.auth.emailLabel), email);
  await user.type(screen.getByLabelText(STR.auth.passwordLabel), password);
  if (name) await user.type(screen.getByLabelText(STR.auth.displayNameLabel), name);
  await user.click(
    screen.getByRole('checkbox', { name: /Согласен на обработку персональных данных/ }),
  );
  await user.click(screen.getByRole('button', { name: STR.auth.registerSubmit }));
}


async function openRegister() {
  await renderApp(ROUTES.register, { as: null });
  
  await screen.findByRole('button', { name: STR.auth.registerSubmit });
}

describe('Авторизация: регистрация', () => {
  it('короткий пароль объясняется правилом контракта', async () => {
    
    const user = userEvent.setup();
    await openRegister();

    
    await submitRegister(user, { email: NEW_EMAIL, password: '1234' });

    
    expect(await screen.findByText(STR.auth.errorPasswordLength)).toBeInTheDocument();
    expect(window.location.pathname).toBe(ROUTES.register);
  });

  it('без согласия на обработку данных форма не уходит', async () => {
    
    const user = userEvent.setup();
    await openRegister();

    
    await user.type(screen.getByLabelText(STR.auth.emailLabel), NEW_EMAIL);
    await user.type(screen.getByLabelText(STR.auth.passwordLabel), GOOD_PASSWORD);
    await user.click(screen.getByRole('button', { name: STR.auth.registerSubmit }));

    
    expect(await screen.findByText(STR.auth.errorConsent)).toBeInTheDocument();
    expect(window.location.pathname).toBe(ROUTES.register);
  });

  it('реклама и продвижение — два отдельных необязательных согласия со ссылками', async () => {
    
    const user = userEvent.setup();
    await openRegister();

    
    const personal = screen.getByRole('checkbox', {
      name: /Согласен на обработку персональных данных/,
    });
    const advertising = screen.getByRole('checkbox', {
      name: /согласие на получение рекламных сообщений/,
    });
    const promotion = screen.getByRole('checkbox', {
      name: /в целях продвижения товаров, работ, услуг на рынке/,
    });
    for (const checkbox of [personal, advertising, promotion]) {
      expect(checkbox).not.toBeChecked();
    }

    
    
    await submitRegister(user, { email: NEW_EMAIL, password: GOOD_PASSWORD });
    expect(await screen.findByText(STR.auth.registerCodeTitle)).toBeInTheDocument();
  });

  it('занятый email — «уже зарегистрирован», а не код 409', async () => {
    
    const user = userEvent.setup();
    await openRegister();

    
    await submitRegister(user, { email: PERSONAS.lite.email, password: GOOD_PASSWORD });

    
    expect(await screen.findByText(STR.auth.errorEmailTaken)).toBeInTheDocument();
    expect(screen.queryByText(STR.auth.errorGeneric)).not.toBeInTheDocument();
  });

  it('успех: регистрация завершается кодом из письма и ведёт в онбординг', async () => {
    
    const user = userEvent.setup();
    await openRegister();
    const requests = watchRequests(['/me', '/profile']);

    
    await submitRegister(user, {
      email: `  ${NEW_EMAIL}  `,
      password: GOOD_PASSWORD,
    });

    
    expect(await screen.findByText(STR.auth.registerCodeTitle)).toBeInTheDocument();
    expect(requests.seen).toEqual([]);

    
    await user.type(screen.getByLabelText(STR.auth.mfaCodeLabel), MOCK_TWO_FACTOR_CODE);
    await user.click(screen.getByRole('button', { name: STR.auth.mfaSubmit }));

    
    
    
    expect(await screen.findByText(STR.onboarding.title)).toBeInTheDocument();
    expect(
      await screen.findByRole('link', { name: `${STR.auth.tierAria}: FREE` }),
    ).toBeInTheDocument();
    
    const account = document.querySelector<HTMLElement>('[data-sidebar-account]');
    expect(account).not.toBeNull();
    expect(within(account as HTMLElement).getByText(NEW_EMAIL)).toBeInTheDocument();
    requests.stop();
  });

  it('неверный код не завершает регистрацию', async () => {
    
    const user = userEvent.setup();
    await openRegister();

    
    await submitRegister(user, {
      email: 'wrong-code@chess.local',
      password: GOOD_PASSWORD,
    });
    expect(await screen.findByText(STR.auth.registerCodeTitle)).toBeInTheDocument();
    await user.type(screen.getByLabelText(STR.auth.mfaCodeLabel), '000000');
    await user.click(screen.getByRole('button', { name: STR.auth.mfaSubmit }));

    
    expect(await screen.findByText(STR.auth.mfaInvalid)).toBeInTheDocument();
    expect(screen.queryByText(STR.onboarding.title)).not.toBeInTheDocument();
  });

  it('авторизованного регистрация уже не интересует', async () => {
    
    await renderApp(ROUTES.register);

    
    await waitFor(() =>
      expect(
        screen.queryByRole('button', { name: STR.auth.registerSubmit }),
      ).not.toBeInTheDocument(),
    );
    expect(screen.getByRole('button', { name: STR.nav.logout })).toBeInTheDocument();
  });
});
