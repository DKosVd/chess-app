import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { ROUTES } from '@/routes';
import { PERSONAS } from '@/test/personas';
import { renderApp } from '@/test/render-app';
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

  it('занятый email — «уже зарегистрирован», а не код 409', async () => {
    
    const user = userEvent.setup();
    await openRegister();

    
    await submitRegister(user, { email: PERSONAS.lite.email, password: GOOD_PASSWORD });

    
    expect(await screen.findByText(STR.auth.errorEmailTaken)).toBeInTheDocument();
    expect(screen.queryByText(STR.auth.errorGeneric)).not.toBeInTheDocument();
  });

  it('успех ведёт в онбординг, а аккаунт получает FREE-тир', async () => {
    
    const user = userEvent.setup();
    await openRegister();

    
    await submitRegister(user, {
      email: `  ${NEW_EMAIL}  `,
      password: GOOD_PASSWORD,
    });

    
    expect(await screen.findByText(STR.onboarding.title)).toBeInTheDocument();
    
    
    await user.click(screen.getByRole('link', { name: STR.shell.profile }));
    expect(await screen.findByRole('heading', { name: STR.profile.title })).toBeInTheDocument();
    expect(await screen.findByText(STR.billing.planNames.FREE)).toBeInTheDocument();
    
    expect(await screen.findByText(NEW_EMAIL)).toBeInTheDocument();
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
