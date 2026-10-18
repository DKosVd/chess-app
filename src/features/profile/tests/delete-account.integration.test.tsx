import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { ROUTES } from '@/routes';
import { renderApp } from '@/test/render-app';
import { watchRequests } from '@/test/requests';
import { STR } from '@/ui/strings';



describe('Профиль: удаление аккаунта', () => {
  it('отмена не удаляет: один клик — только вопрос', async () => {
    
    const user = userEvent.setup();
    const requests = watchRequests(['/account/delete']);
    await renderApp(ROUTES.profile, { as: 'lite' });

    
    await user.click(await screen.findByRole('button', { name: STR.profile.deleteCta }));
    expect(screen.getByText(STR.profile.deleteAsk)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: STR.profile.deleteCancel }));

    
    expect(requests.seen).toEqual([]);
    expect(screen.getByRole('button', { name: STR.profile.deleteCta })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: STR.profile.title })).toBeInTheDocument();
    requests.stop();
  });

  it('подтверждение удаляет аккаунт и выводит на экран входа', async () => {
    
    const user = userEvent.setup();
    const requests = watchRequests(['/account/delete']);
    await renderApp(ROUTES.profile, { as: 'lite' });

    
    await user.click(await screen.findByRole('button', { name: STR.profile.deleteCta }));
    await user.click(screen.getByRole('button', { name: STR.profile.deleteConfirm }));

    
    await waitFor(() => expect(requests.seen).toHaveLength(1));
    await waitFor(() => expect(window.location.pathname).toBe(ROUTES.login));
    expect(screen.queryByText(STR.profile.deleteTitle)).not.toBeInTheDocument();
    requests.stop();
  });
});
