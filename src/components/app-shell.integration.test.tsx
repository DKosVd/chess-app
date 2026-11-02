import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { SIDEBAR_STORAGE_KEY } from '@/features/shell/constants';
import { SIDEBAR_CLOSED_VALUE } from '@/features/shell/utils/sidebar-mode';
import { THEME_ATTR } from '@/features/theme/utils/theme-mode';
import { pluralForm } from '@/lib/plural';
import { getProgressSnapshot } from '@/mocks/state/progress';
import { ROUTES } from '@/routes';
import { PERSONAS } from '@/test/personas';
import { renderApp } from '@/test/render-app';
import { STR } from '@/ui/strings';




function menuTrigger(): HTMLElement {
  return screen.getByRole('button', { name: STR.shell.toggle });
}


function menu(): HTMLElement {
  return screen.getByRole('complementary');
}


function topBar(): HTMLElement {
  return screen.getByRole('banner', { name: STR.shell.topBar });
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

    
    
    const account = within(topBar()).getByRole('link', { name: STR.shell.profile });
    expect(account).toHaveAttribute('href', ROUTES.profile);
  });

  it('переключает тему прямо из меню', async () => {
    
    const user = userEvent.setup();
    await renderApp(ROUTES.home, { as: 'lite' });
    await screen.findByText(new RegExp(STR.home.title, 'i'));

    
    await user.click(within(menu()).getByRole('button', { name: STR.theme.short.dark }));

    
    expect(document.documentElement.getAttribute(THEME_ATTR)).toBe('dark');
  });

  it('у гостя меню нет вовсе: вход — самодостаточный экран', async () => {
    
    await renderApp(ROUTES.login, { as: null });
    await screen.findByText(STR.auth.loginTitle);

    
    expect(screen.queryByRole('complementary')).toBeNull();
    expect(screen.queryByRole('button', { name: STR.shell.toggle })).toBeNull();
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

    
    expect(screen.getByText(STR.appNameShort)).toBeInTheDocument();
    expect(screen.getByRole('group', { name: STR.theme.label })).toBeInTheDocument();
  });
});

describe('Каркас: раскрытость меню', () => {
  it('на игровой странице меню раскрыто: место доски даёт ширина меню, а не полоса', async () => {
    
    
    await renderApp(ROUTES.analysis, { as: 'lite' });
    await screen.findByRole('heading', { name: STR.analysisBoard.title });

    
    expect(menuTrigger()).toHaveAttribute('aria-expanded', 'true');
    expect(menu()).toHaveClass('w-[12.5rem]');
    expect(within(menu()).getByRole('link', { name: STR.nav.home })).toBeInTheDocument();
  });

  it('раскрытость на доске — та же настройка устройства: выбор уходит в хранилище', async () => {
    
    const user = userEvent.setup();
    await renderApp(ROUTES.analysis, { as: 'lite' });
    await screen.findByRole('heading', { name: STR.analysisBoard.title });
    expect(menuTrigger()).toHaveAttribute('aria-expanded', 'true');

    
    await user.click(menuTrigger());

    
    
    expect(menuTrigger()).toHaveAttribute('aria-expanded', 'false');
    expect(localStorage.getItem(SIDEBAR_STORAGE_KEY)).toBe(SIDEBAR_CLOSED_VALUE);
  });

  it('раскрытость не меняется от перехода между поверхностями', async () => {
    
    const user = userEvent.setup();
    await renderApp(ROUTES.home, { as: 'lite' });
    await screen.findByText(new RegExp(STR.home.title, 'i'));
    await user.click(menuTrigger());
    expect(menuTrigger()).toHaveAttribute('aria-expanded', 'false');

    
    await user.click(within(menu()).getByRole('link', { name: STR.nav.analysis }));
    await screen.findByRole('heading', { name: STR.analysisBoard.title });

    
    expect(menuTrigger()).toHaveAttribute('aria-expanded', 'false');
  });

  it('на обычной странице меню раскрыто по умолчанию', async () => {
    
    await renderApp(ROUTES.home, { as: 'lite' });
    await screen.findByText(new RegExp(STR.home.title, 'i'));

    
    expect(menuTrigger()).toHaveAttribute('aria-expanded', 'true');
  });

  it('Ctrl+B сворачивает меню и это тоже выбор пользователя', async () => {
    
    const user = userEvent.setup();
    await renderApp(ROUTES.home, { as: 'lite' });
    await screen.findByText(new RegExp(STR.home.title, 'i'));

    
    await user.keyboard('{Control>}b{/Control}');

    
    expect(menuTrigger()).toHaveAttribute('aria-expanded', 'false');
    expect(localStorage.getItem(SIDEBAR_STORAGE_KEY)).toBe(SIDEBAR_CLOSED_VALUE);
  });

  it('меню стало уже: 200px раскрытым, 68px полосой', async () => {
    
    const user = userEvent.setup();
    await renderApp(ROUTES.home, { as: 'lite' });
    await screen.findByText(new RegExp(STR.home.title, 'i'));

    
    
    expect(menu()).toHaveClass('w-[12.5rem]');

    
    await user.click(menuTrigger());

    
    expect(menu()).toHaveClass('w-[4.25rem]');
  });

  it('в свёрнутой полосе цель пункта — 44px, а не иконка', async () => {
    
    const user = userEvent.setup();
    await renderApp(ROUTES.analysis, { as: 'lite' });
    await screen.findByRole('heading', { name: STR.analysisBoard.title });
    await user.click(menuTrigger());

    
    expect(within(menu()).getByRole('link', { name: STR.nav.home })).toHaveClass('size-11');
    
    expect(menuTrigger()).toHaveClass('size-11');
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



describe('Каркас: верхняя полоса', () => {
  it('держит серию дней, тариф, профиль и выход — по разным краям', async () => {
    
    const streak = getProgressSnapshot(PERSONAS.lite.userId).streak;
    expect(streak).toBeGreaterThan(0);

    
    await renderApp(ROUTES.home, { as: 'lite' });
    await screen.findByText(new RegExp(STR.home.title, 'i'));

    
    const bar = topBar();
    const phrase = await screen.findByText(pluralForm(streak, STR.home.streakForms));
    expect(bar).toContainElement(phrase);
    expect(phrase.parentElement?.querySelector('.figure')?.textContent).toBe(String(streak));

    
    expect(within(bar).getByRole('link', { name: STR.access.upgradeCta })).toHaveAttribute(
      'href',
      ROUTES.billing,
    );
    expect(within(bar).getByRole('link', { name: STR.shell.profile })).toHaveAttribute(
      'href',
      ROUTES.profile,
    );
    expect(within(bar).getByRole('button', { name: STR.nav.logout })).toBeInTheDocument();

    
    expect(within(bar).getAllByRole('button', { name: STR.nav.logout })).toHaveLength(1);
    expect(within(menu()).queryByRole('button', { name: STR.nav.logout })).toBeNull();
    expect(screen.getAllByRole('button', { name: STR.nav.logout })).toHaveLength(1);
  });

  it('у гостя полосы нет: вход — самодостаточный экран', async () => {
    
    await renderApp(ROUTES.login, { as: null });
    await screen.findByText(STR.auth.loginTitle);

    
    expect(screen.queryByRole('banner', { name: STR.shell.topBar })).toBeNull();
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


describe('Каркас: цветные знаки пунктов', () => {
  it('у пунктов разные роли палитры, а не один серый', async () => {
    
    await renderApp(ROUTES.home, { as: 'lite' });
    await screen.findByText(new RegExp(STR.home.title, 'i'));

    
    const analysis = within(menu()).getByRole('link', { name: new RegExp(STR.nav.analysis) });
    expect(analysis.querySelector('[class*="bg-accent-soft"]')).not.toBeNull();

    
    expect(menu().querySelector('[class*="bg-good-soft"]')).not.toBeNull();
    expect(menu().querySelector('[class*="bg-gold-soft"]')).not.toBeNull();
  });
});
