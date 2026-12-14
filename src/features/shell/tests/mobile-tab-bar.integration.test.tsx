import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { fill } from '@/lib/fill';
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

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('Каркас узкого экрана', () => {
  it('внизу пять целей, и активна ровно одна', async () => {
    
    useNarrowScreen();
    const goals: [string, string][] = [
      [STR.nav.home, ROUTES.home],
      [STR.nav.trainingRoom, ROUTES.trainingRoom],
      [STR.nav.catalog, ROUTES.catalog],
      [STR.nav.tasks, ROUTES.tasks],
      [STR.shell.profile, ROUTES.profile],
    ];

    
    await renderApp(ROUTES.home);

    
    const nav = await screen.findByRole('navigation', { name: STR.nav.mainAria });
    expect(within(nav).getAllByRole('link')).toHaveLength(goals.length);
    for (const [label, href] of goals) {
      expect(within(nav).getByRole('link', { name: label })).toHaveAttribute('href', href);
    }
    const current = within(nav).getAllByRole('link', { current: 'page' });
    expect(current).toHaveLength(1);
    expect(current[0]).toHaveAccessibleName(STR.nav.home);
  });

  it('верхняя полоса показывает счётчики дня', async () => {
    
    
    useNarrowScreen();
    
    const counter = (template: string, values: Record<string, string>) => {
      const name = fill(template, values);
      return screen.findByRole('img', { name }).catch(() => screen.findByRole('button', { name }));
    };

    
    await renderApp(ROUTES.home);

    
    expect(await counter(STR.shell.counters.level, { value: '10' })).toBeVisible();
    expect(await counter(STR.shell.counters.streak, { value: '3' })).toBeVisible();
    expect(await counter(STR.shell.counters.rating, { value: '1500' })).toBeVisible();
    expect(await counter(STR.shell.counters.tasks, { done: '3', total: '7' })).toBeVisible();
    expect(await counter(STR.shell.counters.pebbles, { value: '120' })).toBeVisible();
  });

  it('«Меню» верхней полосы открывает полное меню шторкой, пункт её закрывает', async () => {
    
    useNarrowScreen();
    const user = userEvent.setup();
    const { container } = await renderApp(ROUTES.home);
    const topBar = await waitFor(() => {
      const node = container.querySelector('[data-mobile-top-bar]');
      if (!(node instanceof HTMLElement)) throw new Error('верхней полосы нет');
      return node;
    });
    const menu = within(topBar).getByRole('button', { name: STR.shell.menu });
    expect(menu).toHaveAttribute('aria-expanded', 'false');

    
    await user.click(menu);

    
    const sheet = await screen.findByRole('dialog');
    expect(menu).toHaveAttribute('aria-expanded', 'true');
    expect(within(sheet).getByRole('heading', { level: 2, name: STR.shell.menu })).toBeVisible();

    
    await user.click(within(sheet).getByRole('link', { name: STR.nav.studies }));

    
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    expect(menu).toHaveAttribute('aria-expanded', 'false');
  });
});
