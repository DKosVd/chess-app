import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import { ROUTES } from '@/routes';
import { renderApp } from '@/test/render-app';
import { STR } from '@/ui/strings';
import { BOARD_EXTRAS_KEY, readStoredBoardExtras, useBoardExtrasStore } from './board-extras-store';



describe('Настройки доски: стрелки, значки и запись ходов', () => {
  beforeEach(() => {
    localStorage.clear();
    useBoardExtrasStore.setState({
      drawing: true,
      annotations: true,
      notation: 'short',
      split: false,
    });
  });

  it('оба раздела есть и включены по умолчанию', async () => {
    
    await renderApp(ROUTES.settings, { as: 'lite' });

    
    expect(await screen.findByRole('checkbox', { name: STR.settings.arrowsTitle })).toBeChecked();
    expect(screen.getByRole('checkbox', { name: STR.settings.annotationsTitle })).toBeChecked();
    expect(screen.getByText(STR.settings.arrowsText)).toBeInTheDocument();
    expect(screen.getByText(STR.settings.annotationsText)).toBeInTheDocument();
  });

  it('выключение рисования записывается на устройстве, значки остаются', async () => {
    
    await renderApp(ROUTES.settings, { as: 'lite' });
    const arrows = await screen.findByRole('checkbox', { name: STR.settings.arrowsTitle });

    
    await userEvent.click(arrows);

    
    expect(localStorage.getItem(BOARD_EXTRAS_KEY)).toBe('{"drawing":false}');
    expect(useBoardExtrasStore.getState()).toMatchObject({ drawing: false, annotations: true });
  });

  it('после перезагрузки выключенные значки остаются выключенными', async () => {
    
    await renderApp(ROUTES.settings, { as: 'lite' });
    await userEvent.click(
      await screen.findByRole('checkbox', { name: STR.settings.annotationsTitle }),
    );

    
    
    expect(readStoredBoardExtras()).toEqual({
      drawing: true,
      annotations: false,
      notation: 'short',
      split: false,
    });
  });

  it('возврат к умолчанию стирает запись: включённое состояние не хранится', async () => {
    
    useBoardExtrasStore.setState({
      drawing: false,
      annotations: true,
      notation: 'short',
      split: false,
    });
    localStorage.setItem(BOARD_EXTRAS_KEY, '{"drawing":false}');
    await renderApp(ROUTES.settings, { as: 'lite' });

    
    await userEvent.click(await screen.findByRole('checkbox', { name: STR.settings.arrowsTitle }));

    
    expect(localStorage.getItem(BOARD_EXTRAS_KEY)).toBeNull();
  });

  it('выбор полной записи ходов виден на странице и записывается на устройстве', async () => {
    
    await renderApp(ROUTES.settings, { as: 'lite' });

    
    const group = await screen.findByRole('group', { name: STR.settings.moveNotationTitle });
    const [short, long] = within(group).getAllByRole('button');
    if (!short || !long) throw new Error('В выборе записи ходов должны быть две кнопки');
    expect(short).toHaveTextContent('Nf3');
    expect(long).toHaveTextContent('Ng1-f3');
    expect(short).toHaveAttribute('aria-pressed', 'true');
    expect(long).toHaveAttribute('aria-pressed', 'false');
    expect(screen.getByText(STR.settings.moveNotationText)).toBeInTheDocument();

    
    await userEvent.click(long);

    
    expect(long).toHaveAttribute('aria-pressed', 'true');
    expect(short).toHaveAttribute('aria-pressed', 'false');
    expect(localStorage.getItem(BOARD_EXTRAS_KEY)).toBe('{"notation":"long"}');
    expect(readStoredBoardExtras()).toMatchObject({ notation: 'long' });
  });
});
