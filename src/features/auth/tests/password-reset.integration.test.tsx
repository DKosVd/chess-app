import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { MOCK_RESET_TOKEN } from '@/mocks/handlers/auth';
import { ROUTES } from '@/routes';
import { renderApp } from '@/test/render-app';
import { STR } from '@/ui/strings';

describe('Авторизация: восстановление пароля', () => {
  it('после запроса ссылки показывает нейтральное подтверждение', async () => {
    const user = userEvent.setup();
    await renderApp(ROUTES.forgotPassword, { as: null });

    await user.type(await screen.findByLabelText(STR.auth.emailLabel), 'lite@chess.local');
    await user.click(screen.getByRole('button', { name: STR.auth.forgotSubmit }));

    expect(await screen.findByText(STR.auth.forgotSent)).toBeInTheDocument();
  });

  it('меняет пароль по токену из адреса', async () => {
    const user = userEvent.setup();
    await renderApp(`${ROUTES.resetPassword}?token=${MOCK_RESET_TOKEN}`, { as: null });

    await user.type(await screen.findByLabelText(STR.auth.passwordLabel), 'newpassword123');
    await user.type(screen.getByLabelText(STR.auth.resetConfirmLabel), 'newpassword123');
    await user.click(screen.getByRole('button', { name: STR.auth.resetSubmit }));

    expect(await screen.findByText(STR.auth.resetDone)).toBeInTheDocument();
  });

  it('неверный токен объясняется без пустого экрана', async () => {
    const user = userEvent.setup();
    await renderApp(`${ROUTES.resetPassword}?token=bad-token`, { as: null });

    await user.type(await screen.findByLabelText(STR.auth.passwordLabel), 'newpassword123');
    await user.type(screen.getByLabelText(STR.auth.resetConfirmLabel), 'newpassword123');
    await user.click(screen.getByRole('button', { name: STR.auth.resetSubmit }));

    expect(await screen.findByText(STR.auth.resetInvalid)).toBeInTheDocument();
  });
});
