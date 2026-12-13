import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { ROUTES } from '@/routes';
import { renderApp } from '@/test/render-app';
import { STR } from '@/ui/strings';


describe('Поиск по меню', () => {
  it('находит подпункт и оставляет его раздел открытым', async () => {
    
    const user = userEvent.setup();
    await renderApp(ROUTES.home);
    const search = screen.getByRole('searchbox', { name: STR.shell.search });

    
    await user.type(search, 'практик');

    
    expect(await screen.findByRole('link', { name: STR.nav.trainDrills })).toBeVisible();
    expect(screen.getByRole('button', { name: STR.nav.trainingRoom })).toBeVisible();
    expect(screen.queryByRole('link', { name: STR.nav.catalog })).toBeNull();
  });

  it('без совпадений говорит об этом словами', async () => {
    
    const user = userEvent.setup();
    await renderApp(ROUTES.home);
    const search = screen.getByRole('searchbox', { name: STR.shell.search });

    
    await user.type(search, 'абракадабра');

    
    expect(await screen.findByText(STR.shell.searchEmpty)).toBeVisible();
    expect(screen.queryByRole('link', { name: STR.nav.home })).toBeNull();
  });

  it('Escape очищает запрос и возвращает меню', async () => {
    
    const user = userEvent.setup();
    await renderApp(ROUTES.home);
    const search = screen.getByRole('searchbox', { name: STR.shell.search });
    await user.type(search, 'практик');

    
    await user.keyboard('{Escape}');

    
    expect(await screen.findByRole('link', { name: STR.nav.home })).toBeVisible();
    expect(search).toHaveValue('');
  });
});
