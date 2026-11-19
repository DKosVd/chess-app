import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { resetBoardSounds } from '@/features/board/utils/sound';
import { useBoardSoundStore } from '@/features/board/hooks/sound-store';
import { useOutcomeSound } from '@/features/board/hooks/use-outcome-sound';


class FakeAudio {
  src: string;
  volume = 1;
  preload = '';
  muted = false;
  paused = true;
  ended = false;
  currentTime = 0;
  play = vi.fn(() => {
    this.paused = false;
    return Promise.resolve();
  });
  pause = vi.fn(() => {
    this.paused = true;
  });

  constructor(src: string) {
    this.src = src;
  }
}

let players: FakeAudio[] = [];

beforeEach(() => {
  players = [];
  resetBoardSounds();
  class MockAudio extends FakeAudio {
    constructor(src: string) {
      super(src);
      players.push(this);
    }
  }
  vi.stubGlobal('Audio', MockAudio);
});

afterEach(() => {
  vi.unstubAllGlobals();
  resetBoardSounds();
  useBoardSoundStore.setState({ enabled: true });
});


describe('Звук победы и поражения', () => {
  it('победа берёт файл victory, поражение — defeat', () => {
    const { result } = renderHook(() => useOutcomeSound());

    act(() => result.current('win'));
    act(() => result.current('loss'));

    expect(
      players.some(
        (player) => player.src === '/sounds/victory.m4a' && player.play.mock.calls.length > 0,
      ),
    ).toBe(true);
    expect(
      players.some(
        (player) => player.src === '/sounds/defeat.m4a' && player.play.mock.calls.length > 0,
      ),
    ).toBe(true);
  });

  it('выключенный звук доски выключает и итоги', () => {
    useBoardSoundStore.setState({ enabled: false });
    const { result } = renderHook(() => useOutcomeSound());

    act(() => result.current('win'));

    expect(players).toHaveLength(0);
  });
});
