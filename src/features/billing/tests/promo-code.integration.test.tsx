import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { ROUTES } from '@/routes';
import { renderApp } from '@/test/render-app';
import { STR } from '@/ui/strings';

describe('Промокод на тарифах', () => {
  it('проверяет и применяет код', async () => {
    const user = userEvent.setup();
    await renderApp(ROUTES.billing);

    await user.type(await screen.findByLabelText(STR.billing.promoLabel), 'FREE7');
    await user.click(screen.getByRole('button', { name: STR.billing.promoCheck }));
    expect(await screen.findByText(STR.billing.promoDays, { exact: false })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: STR.billing.promoApply }));
    expect(await screen.findByText(/Промокод применён/)).toBeInTheDocument();
  });
});
