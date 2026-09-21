import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { gameHref, ideaHref } from '@/features/catalog/constants';
import { IDEA_ARCHIVE } from '@/mocks/data/ideas';
import { MASTER_GAMES } from '@/mocks/data/master-games';
import { ROUTES } from '@/routes';
import { renderApp } from '@/test/render-app';
import { STR } from '@/ui/strings';



function cell(selector: string): HTMLElement {
  const element = document.querySelector<HTMLElement>(selector);
  if (!element) throw new Error(`Ячейки ${selector} нет в каркасе`);
  return element;
}

describe('Каркас доски: метаинформация рядом с доской', () => {
  it('в просмотре идеи каталога доска — отдельная ячейка, а заголовок и возврат — справа', async () => {
    
    const idea = IDEA_ARCHIVE.find((item) => item.status === 'PUBLISHED');
    if (!idea) throw new Error('В сидах нет опубликованной идеи');

    
    await renderApp(ideaHref(idea.id), { as: 'lite' });
    const heading = await screen.findByRole('heading', { name: idea.title });

    
    const layout = cell('[data-play-layout]');
    const meta = cell('[data-play-meta]');
    const boardCell = cell('[data-play-board]');
    expect(boardCell.querySelector('[data-board]')).not.toBeNull();
    expect(boardCell).not.toContainElement(heading);
    expect(meta).toContainElement(heading);
    expect(meta).toContainElement(
      screen.getByRole('link', { name: `← ${STR.catalog.backToCatalog}` }),
    );
    expect(layout).toContainElement(boardCell);
  });

  it('в просмотре мастер-партии та же раскладка: доска слева, заголовок и возврат справа', async () => {
    
    const game = MASTER_GAMES.find((item) => item.status === 'PUBLISHED');
    if (!game) throw new Error('В сидах нет опубликованной мастер-партии');

    
    await renderApp(gameHref(game.id), { as: 'lite' });
    const heading = await screen.findByRole('heading', { name: game.title });

    
    const meta = cell('[data-play-meta]');
    const boardCell = cell('[data-play-board]');
    expect(boardCell.querySelector('[data-board]')).not.toBeNull();
    expect(boardCell).not.toContainElement(heading);
    expect(meta).toContainElement(heading);
    expect(meta).toContainElement(
      screen.getByRole('link', { name: `← ${STR.catalog.backToCatalog}` }),
    );
  });

  it('на странице настроек доска — отдельный столбец, а заголовок и настройки — справа', async () => {
    
    await renderApp(ROUTES.settings, { as: 'lite' });
    const heading = await screen.findByRole('heading', { name: STR.settings.title });

    
    const layout = cell('[data-play-layout]');
    const meta = cell('[data-play-meta]');
    const boardCell = cell('[data-play-board]');
    expect(boardCell.querySelector('[data-board]')).not.toBeNull();
    expect(meta).not.toContainElement(boardCell);
    expect(boardCell).not.toContainElement(meta);

    
    
    expect(boardCell).not.toContainElement(heading);
    expect(boardCell).not.toContainElement(screen.getByText(STR.settings.themeTitle));
    expect(layout).toContainElement(screen.getByText(STR.settings.themeTitle));

    
    expect(meta).toContainElement(heading);
  });

  it('заголовок режима и подсказка о ходе стоят в правой колонке, а не над доской', async () => {
    
    
    await renderApp(ROUTES.analysis, { as: 'lite' });
    const heading = await screen.findByRole('heading', { name: STR.analysisBoard.title });

    
    const layout = document.querySelector<HTMLElement>('[data-play-layout]');
    const meta = document.querySelector<HTMLElement>('[data-play-meta]');
    expect(layout).not.toBeNull();
    expect(meta).not.toBeNull();

    
    
    expect(meta).toContainElement(heading);
    expect(meta).toContainElement(screen.getByText(STR.board.turnWhite));

    
    const boardCell = document.querySelector<HTMLElement>('[data-play-board]');
    expect(boardCell).not.toBeNull();
    expect(meta).not.toContainElement(boardCell);
    expect(layout).toContainElement(boardCell);
  });

  it('меню настроек доски есть у доски всех режимов, кроме разбора с его своим флипом', async () => {
    
    await renderApp(ROUTES.analysis, { as: 'lite' });
    await screen.findByRole('heading', { name: STR.analysisBoard.title });

    
    expect(screen.queryByRole('button', { name: STR.board.settingsMenu })).toBeNull();

    
    await renderApp(ROUTES.challenge, { as: 'lite' });
    await userEvent.setup().click(await screen.findByRole('button', { name: STR.challenge.start }));

    
    const meta = document.querySelector<HTMLElement>('[data-play-meta]');
    expect(meta).toContainElement(screen.getByRole('button', { name: STR.board.settingsMenu }));
  });

  it('в меню у доски есть переворот и нет пути к внешнему виду', async () => {
    
    const user = userEvent.setup();
    await renderApp(ROUTES.challenge);
    await user.click(await screen.findByRole('button', { name: STR.challenge.start }));

    
    await user.click(screen.getByRole('button', { name: STR.board.settingsMenu }));
    const menu = await screen.findByRole('dialog', { name: STR.board.settingsMenu });

    
    expect(within(menu).getByRole('button', { name: STR.board.flip })).toBeInTheDocument();

    
    
    expect(within(menu).queryByRole('link')).toBeNull();
    expect(within(menu).getAllByRole('button')).toHaveLength(1);
  });

  it('на прогоне челленджа туда же уходит шапка страницы и сам пазл', async () => {
    
    const user = userEvent.setup();
    await renderApp(ROUTES.challenge);
    await user.click(await screen.findByRole('button', { name: STR.challenge.start }));

    
    const meta = document.querySelector<HTMLElement>('[data-play-meta]');
    expect(meta).not.toBeNull();
    const heading = await screen.findByRole('heading', {
      name: STR.challenge.title,
      level: 1,
    });
    expect(meta).toContainElement(heading);
    expect(meta).toContainElement(screen.getByText(STR.challenge.lead));

    
    expect(screen.getAllByRole('heading', { name: STR.challenge.title })).toHaveLength(1);
  });
});
