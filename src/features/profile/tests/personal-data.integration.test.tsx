import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { ROUTES } from '@/routes';
import { renderApp } from '@/test/render-app';
import { STR } from '@/ui/strings';

describe('Настройки: личные данные', () => {
  it('сохраняет имя и согласие в профиль', async () => {
    const user = userEvent.setup();
    await renderApp(ROUTES.settings);

    await user.type(await screen.findByLabelText(STR.profile.personalData.firstName), 'Иван');
    await user.click(screen.getByLabelText(STR.profile.personalData.consentLabel));
    await user.click(screen.getByRole('button', { name: STR.common.save }));

    expect(await screen.findByText(STR.common.saved)).toBeInTheDocument();
  });
});
