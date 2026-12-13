import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { ROUTES } from '@/routes';
import { renderApp } from '@/test/render-app';
import { STR } from '@/ui/strings';


describe('Гостевая поверхность: вход и регистрация', () => {
  it('вход называет страницу заголовком первого уровня', async () => {
    
    await renderApp(ROUTES.login, { as: null });

    
    expect(
      await screen.findByRole('heading', { level: 1, name: STR.auth.loginTitle }),
    ).toBeInTheDocument();
  });

  it('гостевой экран стоит на фоне макета, а карточка — одна', async () => {
    
    await renderApp(ROUTES.login, { as: null });
    await screen.findByRole('heading', { level: 1, name: STR.auth.loginTitle });

    
    expect(document.querySelector('[data-auth-backdrop]')).not.toBeNull();
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);

    
    
    expect(screen.queryByRole('checkbox')).toBeNull();
    expect(screen.queryByRole('button', { name: /google|vk|яндекс/i })).toBeNull();
  });

  it('заголовок вкладки называет страницу, а не весь продукт', async () => {
    
    await renderApp(ROUTES.register, { as: null });
    await screen.findByRole('heading', { level: 1, name: STR.auth.registerTitle });

    
    expect(document.title).toBe(`${STR.auth.registerTitle} — ${STR.appName}`);
  });

  it('пароль скрыт по умолчанию и показывается кнопкой-глазом', async () => {
    
    const user = userEvent.setup();
    await renderApp(ROUTES.login, { as: null });
    const field = await screen.findByLabelText(STR.auth.passwordLabel);
    expect(field).toHaveAttribute('type', 'password');

    
    const toggle = screen.getByRole('button', { name: STR.auth.showPassword });
    await user.click(toggle);

    
    expect(field).toHaveAttribute('type', 'text');
    const hide = screen.getByRole('button', { name: STR.auth.hidePassword });
    expect(hide).toHaveAttribute('aria-pressed', 'true');
  });

  it('правило пароля известно до отправки и связано с полем', async () => {
    
    await renderApp(ROUTES.register, { as: null });
    const field = await screen.findByLabelText(STR.auth.passwordLabel);

    
    expect(screen.getByText(STR.auth.passwordRule)).toBeInTheDocument();
    expect(field).toHaveAccessibleDescription(STR.auth.passwordRule);
  });

  it('ошибка поля привязана к полю, а не только показана рядом', async () => {
    
    const user = userEvent.setup();
    await renderApp(ROUTES.login, { as: null });
    const field = await screen.findByLabelText(STR.auth.emailLabel);

    
    await user.click(screen.getByRole('button', { name: STR.auth.loginSubmit }));

    
    await waitFor(() => expect(field).toHaveAttribute('aria-invalid', 'true'));
    expect(field).toHaveAccessibleDescription(STR.auth.errorRequired);
  });
});
