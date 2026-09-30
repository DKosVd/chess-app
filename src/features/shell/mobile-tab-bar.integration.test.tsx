import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ROUTES } from '@/routes';
import { renderApp } from '@/test/render-app';
import { STR } from '@/ui/strings';




function useNarrowScreen(): void {
  vi.stubGlobal('matchMedia', (query: string) => ({
    matches: true,
    media: query,
    onchange: null,
    addEventListener: () => {},
    removeEventListener: () => {},
    addListener: () => {},
    removeListener: () => {},
    dispatchEvent: () => false,
  }));
}


function tabBar(): HTMLElement {
  return screen.getByRole('navigation', { name: STR.nav.mainAria });
}


function menuButton(): HTMLElement {
  return within(tabBar()).getByRole('button', { name: STR.shell.menu });
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('Нижняя панель узкого экрана', () => {
  it('держит три цели и живёт только на узком экране', async () => {
    
    useNarrowScreen();
    await renderApp(ROUTES.home, { as: 'lite' });
    await screen.findByText(STR.home.title);

    
    expect(tabBar()).toHaveClass('lg:hidden');

    
    
    expect(screen.getByRole('main').parentElement?.parentElement).toHaveClass('pad-nav-bar');

    
    expect(within(tabBar()).getByRole('link', { name: STR.shell.profile })).toHaveAttribute(
      'href',
      ROUTES.profile,
    );
    expect(within(tabBar()).getByRole('link', { name: STR.nav.home })).toHaveAttribute(
      'href',
      ROUTES.home,
    );

    
    expect(menuButton()).toHaveAttribute('aria-expanded', 'false');
  });

  it('на главной активна главная, а в профиле — профиль', async () => {
    
    useNarrowScreen();
    await renderApp(ROUTES.home, { as: 'lite' });
    await screen.findByText(STR.home.title);

    
    expect(within(tabBar()).getByRole('link', { name: STR.nav.home })).toHaveAttribute(
      'aria-current',
      'page',
    );

    
    const user = userEvent.setup();
    await user.click(within(tabBar()).getByRole('link', { name: STR.shell.profile }));

    
    expect(
      await screen.findByRole('heading', { level: 1, name: STR.profile.title }),
    ).toBeInTheDocument();
    expect(within(tabBar()).getByRole('link', { name: STR.shell.profile })).toHaveAttribute(
      'aria-current',
      'page',
    );
    expect(within(tabBar()).getByRole('link', { name: STR.nav.home })).not.toHaveAttribute(
      'aria-current',
    );
  });

  it('на странице вне целей панели активной нет ни одной', async () => {
    
    useNarrowScreen();
    await renderApp(ROUTES.stats, { as: 'lite' });
    await screen.findByRole('heading', { level: 1, name: STR.stats.title });

    
    expect(within(tabBar()).getByRole('link', { name: STR.nav.home })).not.toHaveAttribute(
      'aria-current',
    );
    expect(within(tabBar()).getByRole('link', { name: STR.shell.profile })).not.toHaveAttribute(
      'aria-current',
    );
  });

  it('кнопка «Меню» открывает полное меню шторкой снизу', async () => {
    
    useNarrowScreen();
    const user = userEvent.setup();
    await renderApp(ROUTES.home, { as: 'lite' });
    await screen.findByText(STR.home.title);
    
    const button = menuButton();

    
    await user.click(button);

    
    const sheet = await screen.findByRole('dialog');
    expect(sheet).toHaveClass('bottom-0');
    expect(sheet).toHaveClass('inset-x-0');

    
    
    expect(
      within(sheet).getByRole('heading', { level: 2, name: STR.shell.menu }),
    ).toBeInTheDocument();
    expect(within(sheet).getByRole('link', { name: STR.nav.catalog })).toHaveAttribute(
      'href',
      ROUTES.catalog,
    );
    expect(within(sheet).getByRole('button', { name: STR.nav.logout })).toBeInTheDocument();

    
    expect(button).toHaveAttribute('aria-expanded', 'true');
  });
  it('выбор пункта закрывает шторку и уводит на страницу', async () => {
    
    useNarrowScreen();
    const user = userEvent.setup();
    await renderApp(ROUTES.home, { as: 'lite' });
    await screen.findByText(STR.home.title);
    const button = menuButton();
    await user.click(button);

    
    await user.click(
      within(await screen.findByRole('dialog')).getByRole('link', { name: STR.nav.catalog }),
    );

    
    expect(
      await screen.findByRole('heading', { level: 1, name: STR.catalog.title }),
    ).toBeInTheDocument();
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(button).toHaveAttribute('aria-expanded', 'false');
  });

  it('крестик закрывает шторку', async () => {
    
    useNarrowScreen();
    const user = userEvent.setup();
    await renderApp(ROUTES.home, { as: 'lite' });
    await screen.findByText(STR.home.title);
    const button = menuButton();
    await user.click(button);

    
    await user.click(
      within(await screen.findByRole('dialog')).getByRole('button', { name: STR.shell.close }),
    );

    
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(button).toHaveAttribute('aria-expanded', 'false');
    expect(within(tabBar()).getByRole('link', { name: STR.nav.home })).toHaveAttribute(
      'aria-current',
      'page',
    );
  });

  it('точка ожидающей работы стоит, когда работа есть', async () => {
    
    useNarrowScreen();
    await renderApp(ROUTES.home, { as: 'lite' });
    await screen.findByText(STR.home.title);

    
    await waitFor(() => expect(menuButton().querySelector('.bg-live')).not.toBeNull());

    
    const description = menuButton().getAttribute('aria-describedby');
    expect(description).not.toBeNull();
    expect(screen.getByText(STR.shell.menuPending)).toHaveAttribute('id', description);
  });

  it('без ожидающей работы точки нет', async () => {
    
    useNarrowScreen();
    await renderApp(ROUTES.home, { as: 'free' });
    await screen.findByText(STR.home.title);

    
    expect(menuButton().querySelector('.bg-live')).toBeNull();
    expect(menuButton()).not.toHaveAttribute('aria-describedby');
  });

  it('сверху на узком экране остаётся только марка продукта', async () => {
    
    useNarrowScreen();
    await renderApp(ROUTES.home, { as: 'lite' });
    await screen.findByText(STR.home.title);

    
    expect(screen.getByText(STR.appNameShort)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: STR.shell.toggle })).toBeNull();
    expect(menuButton()).toBeInTheDocument();
  });
});
