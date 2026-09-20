import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { ROUTES } from '@/routes';
import { renderApp } from '@/test/render-app';
import { STR } from '@/ui/strings';


describe('Каркас доски: метаинформация рядом с доской', () => {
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
