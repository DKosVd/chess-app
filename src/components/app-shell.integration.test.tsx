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
    await screen.findByRole('heading', { level: 1, name: STR.nav.home });

    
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
    await screen.findByRole('heading', { level: 1, name: STR.nav.home });

    
    const topBar = document.querySelector<HTMLElement>('[data-desktop-top-bar]');
    expect(topBar).not.toBeNull();
    await user.click(within(topBar as HTMLElement).getByRole('button', { name: STR.theme.dark }));

    
    expect(document.documentElement.getAttribute(THEME_ATTR)).toBe('dark');
  });

  it('верхняя полоса широкого экрана: поиск курсов и счётчики дня', async () => {
    
    await renderApp(ROUTES.home, { as: 'lite' });
    await screen.findByRole('heading', { level: 1, name: STR.nav.home });

    
    const topBar = document.querySelector<HTMLElement>('[data-desktop-top-bar]');
    expect(topBar).not.toBeNull();
    expect(
      within(topBar as HTMLElement).getByRole('link', { name: STR.shell.searchCourses }),
    ).toHaveAttribute('href', catalogHref('courses'));
    
    expect(
      await within(topBar as HTMLElement).findByRole('button', { name: /Уровень: 10/ }),
    ).toBeVisible();

    
    
    expect(topBar).toHaveClass('h-[70px]');
    const search = within(topBar as HTMLElement).getByRole('link', {
      name: STR.shell.searchCourses,
    });
    expect(search).toHaveClass('h-10', 'w-[450px]', 'rounded-lg');
    expect(search).toHaveTextContent(STR.shell.searchCourses);

    
    const counters = topBar!.querySelector('[data-top-counters]');
    expect(counters).not.toBeNull();
    
    
    const order = Array.from(
      counters!.querySelectorAll('[data-level-trigger] button, [role="img"]'),
    ).map((chip) => chip.getAttribute('aria-label')!.split(':')[0]);
    expect(order).toEqual([
      STR.shell.counters.level.split(':')[0],
      STR.shell.counters.streak.split(':')[0],
      STR.shell.counters.rating.split(':')[0],
      STR.shell.counters.tasks.split(':')[0],
      STR.shell.counters.pebbles.split(':')[0],
    ]);

    
    
    const theme = within(topBar as HTMLElement).getByRole('group', { name: STR.theme.label });
    expect(theme).toHaveClass('rounded-full', 'bg-accent-soft');
    expect(within(theme).getAllByRole('button')).toHaveLength(2);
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
    await screen.findByRole('heading', { level: 1, name: STR.nav.home });
    await toggleMenu(user);
    expect(menu()).toHaveAttribute('data-state', 'collapsed');

    
    
    await user.click(within(menu()).getByRole('link', { name: STR.nav.stats }));
    await screen.findByRole('heading', { name: STR.stats.title });

    
    expect(menu()).toHaveAttribute('data-state', 'collapsed');
  });

  it('на обычной странице меню раскрыто по умолчанию', async () => {
    
    await renderApp(ROUTES.home, { as: 'lite' });
    await screen.findByRole('heading', { level: 1, name: STR.nav.home });

    
    expect(menu()).toHaveAttribute('data-state', 'expanded');
  });

  it('Ctrl+B сворачивает меню и это тоже выбор пользователя', async () => {
    
    const user = userEvent.setup();
    await renderApp(ROUTES.home, { as: 'lite' });
    await screen.findByRole('heading', { level: 1, name: STR.nav.home });

    
    await user.keyboard('{Control>}b{/Control}');

    
    expect(menu()).toHaveAttribute('data-state', 'collapsed');
    expect(localStorage.getItem(SIDEBAR_STORAGE_KEY)).toBe(SIDEBAR_CLOSED_VALUE);
  });

  it('в шапке меню нет кнопки сворачивания — сворачивают только сочетанием', async () => {
    
    const user = userEvent.setup();
    await renderApp(ROUTES.home, { as: 'lite' });
    await screen.findByRole('heading', { level: 1, name: STR.nav.home });

    
    
    const header = document.querySelector('[data-sidebar-header]');
    expect(header).not.toBeNull();
    expect(header?.querySelector('button')).toBeNull();

    
    await toggleMenu(user);
    expect(menu()).toHaveAttribute('data-state', 'collapsed');
  });

  it('меню — 323px раскрытым и 68px полосой', async () => {
    
    const user = userEvent.setup();
    await renderApp(ROUTES.home, { as: 'lite' });
    await screen.findByRole('heading', { level: 1, name: STR.nav.home });

    
    
    expect(menu()).toHaveClass('w-[323px]');

    
    await toggleMenu(user);

    
    expect(menu()).toHaveClass('w-[4.25rem]');
  });

  it('в свёрнутой полосе цель пункта — 44px, а не иконка', async () => {
    
    const user = userEvent.setup();
    await renderApp(ROUTES.home, { as: 'lite' });
    await screen.findByRole('heading', { level: 1, name: STR.nav.home });
    await toggleMenu(user);

    
    expect(within(menu()).getByRole('link', { name: STR.nav.home })).toHaveClass('size-11');
  });

  it('страница держит колонку 1440px и отступы 16/20/24', async () => {
    
    await renderApp(ROUTES.home, { as: 'lite' });
    await screen.findByRole('heading', { level: 1, name: STR.nav.home });

    
    const main = screen.getByRole('main');
    expect(main).toHaveClass('max-w-[1440px]');
    expect(main).toHaveClass('px-4');
    expect(main).toHaveClass('sm:px-5');
    expect(main).toHaveClass('lg:px-6');
  });
});


describe('Каркас: свечение страницы', () => {
  it('лежит слоем каркаса за всем и стоит в точке кадра', async () => {
    
    await renderApp(ROUTES.home, { as: 'lite' });
    await screen.findByRole('heading', { level: 1, name: STR.nav.home });

    
    const glow = document.querySelector<HTMLElement>('[data-page-glow]');
    expect(glow).not.toBeNull();
    expect(glow).toHaveAttribute('aria-hidden', 'true');
    expect(glow?.className).toContain('pointer-events-none');
    expect(screen.getByRole('main').contains(glow!)).toBe(false);

    
    const ellipse = glow!.firstElementChild as HTMLElement;
    expect(ellipse.className).toContain('left-[657px]');
    expect(ellipse.className).toContain('top-[-583px]');
    expect(ellipse.className).toContain('w-[920px]');
    expect(ellipse.className).toContain('h-[920px]');
  });

  it('у гостя своего свечения нет: у экранов входа фон макета', async () => {
    
    await renderApp(ROUTES.login, { as: null });

    
    expect(document.querySelector('[data-page-glow]')).toBeNull();
  });
});



describe('Каркас: подвал меню', () => {
  it('карточка о себе: аккаунт и лаймовый путь к тарифу', async () => {
    
    await renderApp(ROUTES.home, { as: 'lite' });
    await screen.findByRole('heading', { level: 1, name: STR.nav.home });

    const panel = menu();
    const card = panel.querySelector<HTMLElement>('[data-sidebar-account]');
    expect(card).not.toBeNull();
    const upgrade = within(card as HTMLElement).getByRole('link', {
      name: STR.access.upgradeCta,
    });

    
    expect(upgrade).toHaveAttribute('href', ROUTES.billing);
    expect(upgrade).toHaveClass('bg-accent', 'rounded-full');

    
    const settings = within(panel).getByRole('link', { name: STR.nav.settings });
    const logout = within(panel).getByRole('button', { name: STR.nav.logout });
    expect(settings.closest('li')?.nextElementSibling).toBe(logout.closest('li'));
    expect(settings.compareDocumentPosition(card!) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(logout.compareDocumentPosition(card!) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();

    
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
    await screen.findByRole('heading', { level: 1, name: STR.nav.home });

    
    const label = within(menu()).getByText(STR.nav.sections.tools);
    expect(within(menu()).getAllByText(STR.nav.sections.tools)).toHaveLength(1);

    
    
    
    
    const last = within(menu()).getByRole('link', { name: new RegExp(STR.nav.stats) });
    expect(last.compareDocumentPosition(label) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(label.closest('ul')).toBe(last.closest('ul'));
    expect((label.closest('ul') as HTMLElement).className).not.toContain('mt-auto');

    
    
    const settings = within(menu()).getByRole('link', { name: STR.nav.settings });
    expect(label.compareDocumentPosition(settings) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it('не превращает пункты в подменю: у «Анализа» нет родительской группы', async () => {
    
    await renderApp(ROUTES.home, { as: 'lite' });
    await screen.findByRole('heading', { level: 1, name: STR.nav.home });

    
    
    expect(within(menu()).getByText(STR.nav.sections.tools).closest('a')).toBeNull();
    const analysis = within(menu()).getByRole('link', { name: new RegExp(STR.nav.analysis) });
    expect(analysis.closest('ul')?.parentElement?.closest('ul')).toBeNull();
  });
});


describe('Каркас: тон знаков пунктов', () => {
  it('держит один нейтральный тон и красит только активный пункт', async () => {
    
    await renderApp(ROUTES.home, { as: 'lite' });
    await screen.findByRole('heading', { level: 1, name: STR.nav.home });

    const linkOf = (label: string): HTMLElement =>
      within(menu()).getByRole('link', { name: new RegExp(label) });
    const iconOf = (label: string): HTMLElement => {
      const icon = linkOf(label).querySelector<HTMLElement>('svg.size-6');
      if (!icon) throw new Error(`Знак пункта «${label}» не найден`);
      return icon;
    };

    
    for (const label of [STR.nav.analysis, STR.nav.events, STR.nav.stats]) {
      expect(linkOf(label)).toHaveClass('text-ink');
      expect(iconOf(label).getAttribute('class') ?? '').not.toContain('bg-');
    }

    
    expect(linkOf(STR.nav.home)).toHaveClass('text-accent-text');
    expect(iconOf(STR.nav.home)).toBeInTheDocument();
  });
});

describe('Каркас: клавиатура', () => {
  it('первая цель — «К содержимому», а main принимает фокус', async () => {
    
    await renderApp(ROUTES.home, { as: 'lite' });
    await screen.findByRole('heading', { level: 1, name: STR.nav.home });

    
    
    const skip = screen.getByRole('link', { name: STR.shell.skipToContent });
    expect(skip).toHaveAttribute('href', '#main');

    
    const main = document.getElementById('main');
    expect(main).not.toBeNull();
    expect(main).toHaveAttribute('tabindex', '-1');
  });
});
