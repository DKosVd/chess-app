import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { SIDEBAR_STORAGE_KEY } from '@/features/shell/constants';
import { catalogHref } from '@/features/catalog/constants';
import { SIDEBAR_CLOSED_VALUE } from '@/features/shell/utils/sidebar-mode';
import { THEME_ATTR } from '@/features/theme/utils/theme-mode';
import { ROUTES } from '@/routes';
import { renderApp } from '@/test/render-app';
import { STR } from '@/ui/strings';




async function toggleMenu(user: ReturnType<typeof userEvent.setup>) {
  await user.keyboard('{Control>}b{/Control}');
}


function menu(): HTMLElement {
  return screen.getByRole('complementary');
}

describe('Каркас: меню вместо шапки', () => {
  it('держит разделы, активный пункт и переход в профиль', async () => {
    
    await renderApp(ROUTES.home, { as: 'lite' });
    await screen.findByText(new RegExp(STR.home.title, 'i'));

    
    expect(within(menu()).getByRole('link', { name: STR.nav.home })).toHaveAttribute(
      'aria-current',
      'page',
    );
    expect(within(menu()).getByRole('link', { name: STR.nav.analysis })).toHaveAttribute(
      'href',
      ROUTES.analysis,
    );

    
    
    const account = within(menu()).getByRole('link', { name: STR.shell.profile });
    expect(account).toHaveAttribute('href', ROUTES.profile);
  });

  it('переключает тему прямо из верхней полосы', async () => {
    
    const user = userEvent.setup();
    await renderApp(ROUTES.home, { as: 'lite' });
    await screen.findByText(new RegExp(STR.home.title, 'i'));

    
    const topBar = document.querySelector<HTMLElement>('[data-desktop-top-bar]');
    expect(topBar).not.toBeNull();
    await user.click(
      within(topBar as HTMLElement).getByRole('button', { name: STR.theme.short.dark }),
    );

    
    expect(document.documentElement.getAttribute(THEME_ATTR)).toBe('dark');
  });

  it('верхняя полоса широкого экрана: поиск курсов и счётчики дня', async () => {
    
    await renderApp(ROUTES.home, { as: 'lite' });
    await screen.findByText(new RegExp(STR.home.title, 'i'));

    
    const topBar = document.querySelector<HTMLElement>('[data-desktop-top-bar]');
    expect(topBar).not.toBeNull();
    expect(
      within(topBar as HTMLElement).getByRole('link', { name: STR.shell.searchCourses }),
    ).toHaveAttribute('href', catalogHref('courses'));
    expect(
      await within(topBar as HTMLElement).findByRole('img', { name: /Уровень: 10/ }),
    ).toBeVisible();
  });

  it('у гостя меню нет вовсе: вход — самодостаточный экран', async () => {
    
    await renderApp(ROUTES.login, { as: null });
    await screen.findByText(STR.auth.loginTitle);

    
    expect(screen.queryByRole('complementary')).toBeNull();
    expect(screen.queryByRole('button', { name: STR.shell.menu })).toBeNull();
    expect(screen.queryByRole('navigation', { name: STR.nav.mainAria })).toBeNull();
    expect(screen.queryByRole('link', { name: STR.shell.profile })).toBeNull();

    
    expect(screen.getByRole('button', { name: STR.auth.loginSubmit })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: STR.auth.toRegister })).toBeInTheDocument();
  });

  it('на входе ничего не перекрыто: закрытый слой тарифов не остаётся на экране', async () => {
    
    await renderApp(ROUTES.login, { as: null });
    await screen.findByRole('heading', { level: 1, name: STR.auth.loginTitle });

    
    
    expect(document.querySelector('div[aria-hidden="true"]')).toBeNull();
    expect(screen.getByLabelText(STR.auth.emailLabel)).toBeEnabled();
    expect(screen.getByLabelText(STR.auth.passwordLabel)).toBeEnabled();
  });

  it('гостевой экран подписан продуктом и даёт выбрать тему', async () => {
    
    await renderApp(ROUTES.login, { as: null });
    await screen.findByRole('heading', { level: 1, name: STR.auth.loginTitle });

    
    expect(document.querySelector('[data-auth-backdrop]')).not.toBeNull();
    expect(screen.getByRole('img', { name: STR.appNameShort })).toBeInTheDocument();
    expect(screen.getByRole('group', { name: STR.theme.label })).toBeInTheDocument();
  });
});

describe('Каркас: раскрытость меню', () => {
  it('на поверхности с доской каркаса нет: ни меню, ни полосы, но есть возврат', async () => {
    
    
    
    await renderApp(ROUTES.analysis, { as: 'lite' });
    await screen.findByRole('heading', { name: STR.analysisBoard.title });

    
    expect(screen.queryByRole('complementary')).toBeNull();
    expect(screen.queryByRole('button', { name: STR.shell.menu })).toBeNull();

    
    
    expect(screen.getByRole('button', { name: STR.common.backHome })).toBeInTheDocument();
  });

  it('раскрытость не меняется от перехода между поверхностями', async () => {
    
    const user = userEvent.setup();
    await renderApp(ROUTES.home, { as: 'lite' });
    await screen.findByText(new RegExp(STR.home.title, 'i'));
    await toggleMenu(user);
    expect(menu()).toHaveAttribute('data-state', 'collapsed');

    
    
    await user.click(within(menu()).getByRole('link', { name: STR.nav.stats }));
    await screen.findByRole('heading', { name: STR.stats.title });

    
    expect(menu()).toHaveAttribute('data-state', 'collapsed');
  });

  it('на обычной странице меню раскрыто по умолчанию', async () => {
    
    await renderApp(ROUTES.home, { as: 'lite' });
    await screen.findByText(new RegExp(STR.home.title, 'i'));

    
    expect(menu()).toHaveAttribute('data-state', 'expanded');
  });

  it('Ctrl+B сворачивает меню и это тоже выбор пользователя', async () => {
    
    const user = userEvent.setup();
    await renderApp(ROUTES.home, { as: 'lite' });
    await screen.findByText(new RegExp(STR.home.title, 'i'));

    
    await user.keyboard('{Control>}b{/Control}');

    
    expect(menu()).toHaveAttribute('data-state', 'collapsed');
    expect(localStorage.getItem(SIDEBAR_STORAGE_KEY)).toBe(SIDEBAR_CLOSED_VALUE);
  });

  it('в шапке меню нет кнопки сворачивания — сворачивают только сочетанием', async () => {
    
    const user = userEvent.setup();
    await renderApp(ROUTES.home, { as: 'lite' });
    await screen.findByText(new RegExp(STR.home.title, 'i'));

    
    
    const header = document.querySelector('[data-sidebar-header]');
    expect(header).not.toBeNull();
    expect(header?.querySelector('button')).toBeNull();

    
    await toggleMenu(user);
    expect(menu()).toHaveAttribute('data-state', 'collapsed');
  });

  it('меню — 255px раскрытым и 68px полосой', async () => {
    
    const user = userEvent.setup();
    await renderApp(ROUTES.home, { as: 'lite' });
    await screen.findByText(new RegExp(STR.home.title, 'i'));

    
    
    expect(menu()).toHaveClass('w-[15rem]');

    
    await toggleMenu(user);

    
    expect(menu()).toHaveClass('w-[4.25rem]');
  });

  it('в свёрнутой полосе цель пункта — 44px, а не иконка', async () => {
    
    const user = userEvent.setup();
    await renderApp(ROUTES.home, { as: 'lite' });
    await screen.findByText(new RegExp(STR.home.title, 'i'));
    await toggleMenu(user);

    
    expect(within(menu()).getByRole('link', { name: STR.nav.home })).toHaveClass('size-11');
  });

  it('страница держит колонку 1440px и отступы 16/20/24', async () => {
    
    await renderApp(ROUTES.home, { as: 'lite' });
    await screen.findByText(new RegExp(STR.home.title, 'i'));

    
    const main = screen.getByRole('main');
    expect(main).toHaveClass('max-w-[1440px]');
    expect(main).toHaveClass('px-4');
    expect(main).toHaveClass('sm:px-5');
    expect(main).toHaveClass('lg:px-6');
  });
});



describe('Каркас: подвал меню', () => {
  it('настройки — над разделителем, ниже только про себя', async () => {
    
    await renderApp(ROUTES.home, { as: 'lite' });
    await screen.findByText(new RegExp(STR.home.title, 'i'));

    const panel = menu();
    const upgrade = within(panel).getByRole('link', { name: STR.access.upgradeCta });
    const separator = within(panel).getByRole('separator');
    const account = within(panel).getByRole('link', { name: STR.shell.profile });
    const settings = within(panel).getByRole('link', { name: STR.nav.settings });
    const logout = within(panel).getByRole('button', { name: STR.nav.logout });

    
    expect(settings.nextElementSibling).toBe(logout);
    expect(logout.nextElementSibling).toBe(separator);
    
    expect(upgrade).toHaveAttribute('href', ROUTES.billing);
    expect(upgrade).toHaveClass('[background-image:var(--premium-gradient)]');
    expect(
      separator.compareDocumentPosition(upgrade) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();

    
    for (const below of [account, upgrade]) {
      expect(
        separator.compareDocumentPosition(below) & Node.DOCUMENT_POSITION_FOLLOWING,
      ).toBeTruthy();
    }
    
    const topBar = document.querySelector<HTMLElement>('[data-desktop-top-bar]');
    expect(
      within(topBar as HTMLElement).getByRole('group', { name: STR.theme.label }),
    ).toBeInTheDocument();

    
    expect(screen.getAllByRole('button', { name: STR.nav.logout })).toHaveLength(1);
    expect(screen.getAllByRole('link', { name: STR.shell.profile })).toHaveLength(1);
  });
});

describe('Каркас: надпись «Инструменты» в меню', () => {
  it('стоит внизу панели: одна надпись, под ней все инструменты', async () => {
    
    await renderApp(ROUTES.home, { as: 'lite' });
    await screen.findByText(new RegExp(STR.home.title, 'i'));

    
    const label = within(menu()).getByText(STR.nav.sections.tools);
    expect(within(menu()).getAllByText(STR.nav.sections.tools)).toHaveLength(1);

    
    
    
    
    const last = within(menu()).getByRole('link', { name: new RegExp(STR.nav.stats) });
    expect(last.compareDocumentPosition(label) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(label.closest('ul')).toBe(last.closest('ul'));
    expect((label.closest('ul') as HTMLElement).className).not.toContain('mt-auto');

    
    
    const settings = within(menu()).getByRole('link', { name: STR.nav.settings });
    expect(settings.closest('ul')).toBeNull();
    expect(label.compareDocumentPosition(settings) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it('не превращает пункты в подменю: у «Анализа» нет родительской группы', async () => {
    
    await renderApp(ROUTES.home, { as: 'lite' });
    await screen.findByText(new RegExp(STR.home.title, 'i'));

    
    
    expect(within(menu()).getByText(STR.nav.sections.tools).closest('a')).toBeNull();
    const analysis = within(menu()).getByRole('link', { name: new RegExp(STR.nav.analysis) });
    expect(analysis.closest('ul')?.parentElement?.closest('ul')).toBeNull();
  });
});


describe('Каркас: тон знаков пунктов', () => {
  it('держит один нейтральный тон и красит только активный пункт', async () => {
    
    await renderApp(ROUTES.home, { as: 'lite' });
    await screen.findByText(new RegExp(STR.home.title, 'i'));

    const iconOf = (label: string): HTMLElement => {
      const link = within(menu()).getByRole('link', { name: new RegExp(label) });
      const icon = link.querySelector<HTMLElement>('[class*="size-7"]');
      if (!icon) throw new Error(`Знак пункта «${label}» не найден`);
      return icon;
    };

    
    for (const label of [STR.nav.analysis, STR.nav.events, STR.nav.stats]) {
      expect(iconOf(label)).toHaveClass('bg-surface-2', 'text-ink-2');
    }

    
    expect(iconOf(STR.nav.home)).toHaveClass('bg-accent-soft', 'text-accent-text');
    expect(iconOf(STR.nav.home)).not.toHaveClass('bg-surface-2');
  });
});

describe('Каркас: клавиатура', () => {
  it('первая цель — «К содержимому», а main принимает фокус', async () => {
    
    await renderApp(ROUTES.home, { as: 'lite' });
    await screen.findByText(new RegExp(STR.home.title, 'i'));

    
    
    const skip = screen.getByRole('link', { name: STR.shell.skipToContent });
    expect(skip).toHaveAttribute('href', '#main');

    
    const main = document.getElementById('main');
    expect(main).not.toBeNull();
    expect(main).toHaveAttribute('tabindex', '-1');
  });
});
