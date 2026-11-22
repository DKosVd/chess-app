import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { ROUTES } from '@/routes';
import { renderApp } from '@/test/render-app';
import { STR } from '@/ui/strings';

describe('Профиль: личные данные', () => {
  it('сохраняет имя в профиль и не даёт отозвать согласие формы', async () => {
    const user = userEvent.setup();
    await renderApp(ROUTES.profile);

    await user.type(await screen.findByLabelText(STR.profile.personalData.firstName), 'Иван');
    await user.click(screen.getByRole('button', { name: STR.common.save }));

    expect(await screen.findByText(STR.common.saved)).toBeInTheDocument();
    expect(
      screen.queryByRole('checkbox', { name: /Согласен на обработку персональных данных/ }),
    ).toBeNull();
    expect(screen.getByText(STR.profile.personalData.consentNote)).toBeInTheDocument();
  });
});
