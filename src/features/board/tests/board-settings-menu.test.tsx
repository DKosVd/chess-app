import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { STR } from '@/ui/strings';
import { BoardSettingsMenu } from '@/features/board/components/board-settings-menu';
import { resetBoardSounds } from '@/features/board/utils/sound';
import { BOARD_SOUND_KEY, useBoardSoundStore } from '@/features/board/hooks/sound-store';




class StubAudio {
  
  static played: string[] = [];
  
  static silenced: string[] = [];
  src: string;
  volume = 1;
  muted = false;
  ended = false;
  paused = true;
  preload = '';
  currentTime = 0;

  constructor(src: string) {
    this.src = src;
  }

  play(): Promise<void> {
    (this.muted ? StubAudio.silenced : StubAudio.played).push(this.src);
    this.paused = false;
    return Promise.resolve();
  }

  pause(): void {
    this.paused = true;
  }
}


async function openMenu(): Promise<HTMLElement> {
  render(<BoardSettingsMenu flipped={false} onFlip={vi.fn()} />);
  await userEvent.click(screen.getByRole('button', { name: STR.board.settingsMenu }));
  return screen.findByRole('dialog', { name: STR.board.settingsMenu });
}

beforeEach(() => {
  localStorage.clear();
  StubAudio.played = [];
  StubAudio.silenced = [];
  vi.stubGlobal('Audio', StubAudio);
  resetBoardSounds();
  useBoardSoundStore.setState({ enabled: true });
});

describe('Меню у доски: звук', () => {
  it('звук включён — пункт меню это показывает, выключение молчит', async () => {
    
    const menu = await openMenu();
    const sound = within(menu).getByRole('button', { name: STR.board.sound });
    expect(sound).toHaveAttribute('aria-pressed', 'true');

    
    await userEvent.click(sound);

    
    expect(useBoardSoundStore.getState().enabled).toBe(false);
    expect(localStorage.getItem(BOARD_SOUND_KEY)).toBe('off');
    expect(sound).toHaveAttribute('aria-pressed', 'false');

    
    expect(StubAudio.played).toEqual([]);
    expect(menu).toBeInTheDocument();
  });

  it('выключенный звук включается обратно: подтверждение слышно, записи нет', async () => {
    
    localStorage.setItem(BOARD_SOUND_KEY, 'off');
    useBoardSoundStore.setState({ enabled: false });
    const menu = await openMenu();
    const sound = within(menu).getByRole('button', { name: STR.board.sound });
    expect(sound).toHaveAttribute('aria-pressed', 'false');

    
    await userEvent.click(sound);

    
    expect(sound).toHaveAttribute('aria-pressed', 'true');
    expect(localStorage.getItem(BOARD_SOUND_KEY)).toBeNull();

    
    
    expect(StubAudio.played).toEqual(['/sounds/move.aac']);
    expect(StubAudio.silenced).toHaveLength(4);
  });

  it('звук доступен с клавиатуры: Tab до «трёх точек», Enter — в меню и по пункту', async () => {
    
    const user = userEvent.setup();
    render(<BoardSettingsMenu flipped={false} onFlip={vi.fn()} />);
    await user.tab();
    expect(screen.getByRole('button', { name: STR.board.settingsMenu })).toHaveFocus();

    
    await user.keyboard('{Enter}');
    const menu = await screen.findByRole('dialog', { name: STR.board.settingsMenu });
    const sound = within(menu).getByRole('button', { name: STR.board.sound });
    sound.focus();
    await user.keyboard('{Enter}');

    
    expect(useBoardSoundStore.getState().enabled).toBe(false);
    expect(sound).toHaveAttribute('aria-pressed', 'false');
  });

  it('переворот доски на месте: звук не вытесняет прежний пункт', async () => {
    
    const onFlip = vi.fn();
    render(<BoardSettingsMenu flipped={false} onFlip={onFlip} />);
    await userEvent.click(screen.getByRole('button', { name: STR.board.settingsMenu }));
    const menu = await screen.findByRole('dialog', { name: STR.board.settingsMenu });

    
    await userEvent.click(within(menu).getByRole('button', { name: STR.board.flip }));

    
    expect(onFlip).toHaveBeenCalledTimes(1);
    expect(useBoardSoundStore.getState().enabled).toBe(true);
  });

  it('доска без переворота всё равно умеет глушить звук', async () => {
    
    render(<BoardSettingsMenu />);
    await userEvent.click(screen.getByRole('button', { name: STR.board.settingsMenu }));
    const menu = await screen.findByRole('dialog', { name: STR.board.settingsMenu });

    
    
    expect(within(menu).queryByRole('button', { name: STR.board.flip })).toBeNull();
    await userEvent.click(within(menu).getByRole('button', { name: STR.board.sound }));
    expect(useBoardSoundStore.getState().enabled).toBe(false);
  });
});
