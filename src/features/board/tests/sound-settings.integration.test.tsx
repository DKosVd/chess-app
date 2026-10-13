import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import { ROUTES } from '@/routes';
import { renderApp } from '@/test/render-app';
import { STR } from '@/ui/strings';
import { BOARD_SOUND_KEY, useBoardSoundStore } from '@/features/board/hooks/sound-store';



describe('Настройки доски: звук', () => {
  beforeEach(() => {
    localStorage.clear();
    useBoardSoundStore.setState({ enabled: true });
  });

  it('переключатель есть и включён по умолчанию', async () => {
    
    await renderApp(ROUTES.settings, { as: 'lite' });

    
    const toggle = await screen.findByRole('checkbox', { name: STR.settings.soundTitle });
    expect(toggle).toBeChecked();
  });

  it('выключение звука записывается на устройстве', async () => {
    
    await renderApp(ROUTES.settings, { as: 'lite' });
    const toggle = await screen.findByRole('checkbox', {
      name: STR.settings.soundTitle,
    });

    
    await userEvent.click(toggle);

    
    expect(localStorage.getItem(BOARD_SOUND_KEY)).toBe('off');
    expect(useBoardSoundStore.getState().enabled).toBe(false);
  });

  it('после перезагрузки выключенный звук остаётся выключенным', async () => {
    
    localStorage.setItem(BOARD_SOUND_KEY, 'off');
    useBoardSoundStore.setState({ enabled: false });

    
    await renderApp(ROUTES.settings, { as: 'lite' });

    
    expect(
      await screen.findByRole('checkbox', { name: STR.settings.soundTitle }),
    ).not.toBeChecked();
  });

  it('включение обратно убирает запись: состояние по умолчанию не хранится', async () => {
    
    useBoardSoundStore.setState({ enabled: false });
    localStorage.setItem(BOARD_SOUND_KEY, 'off');
    await renderApp(ROUTES.settings, { as: 'lite' });
    const toggle = await screen.findByRole('checkbox', {
      name: STR.settings.soundTitle,
    });

    
    await userEvent.click(toggle);

    
    expect(localStorage.getItem(BOARD_SOUND_KEY)).toBeNull();
    expect(useBoardSoundStore.getState().enabled).toBe(true);
  });

  it('звук, заглушённый из меню у доски, виден тумблером: это одна настройка', async () => {
    
    await renderApp(ROUTES.settings, { as: 'lite' });
    const toggle = await screen.findByRole('checkbox', { name: STR.settings.soundTitle });
    expect(toggle).toBeChecked();

    
    await userEvent.click(screen.getByRole('button', { name: STR.board.settingsMenu }));
    const menu = await screen.findByRole('dialog', { name: STR.board.settingsMenu });
    await userEvent.click(within(menu).getByRole('button', { name: STR.board.sound }));

    
    expect(toggle).not.toBeChecked();
    expect(localStorage.getItem(BOARD_SOUND_KEY)).toBe('off');
  });
});
