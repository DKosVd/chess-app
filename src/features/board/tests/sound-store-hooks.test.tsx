import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { resetBoardSounds } from '@/features/board/utils/sound';
import {
  BOARD_SOUND_KEY,
  readStoredBoardSound,
  useBoardSoundSetting,
  useBoardSoundStore,
  writeStoredBoardSound,
} from '@/features/board/hooks/sound-store';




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

beforeEach(() => {
  localStorage.clear();
  StubAudio.played = [];
  StubAudio.silenced = [];
  vi.stubGlobal('Audio', StubAudio);
  resetBoardSounds();
  useBoardSoundStore.setState({ enabled: true });
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('Настройка звука: тумблер', () => {
  it('по умолчанию звук включён, выключение записывается на устройство', () => {
    
    const { result } = renderHook(() => useBoardSoundSetting());
    expect(result.current.enabled).toBe(true);

    act(() => result.current.setEnabled(false));

    
    expect(result.current.enabled).toBe(false);
    expect(localStorage.getItem(BOARD_SOUND_KEY)).toBe('off');
    expect(readStoredBoardSound()).toBe(false);
  });

  it('выключение молчит: подтверждать нужно только включённый звук', () => {
    
    const { result } = renderHook(() => useBoardSoundSetting());
    act(() => result.current.setEnabled(false));

    
    expect(StubAudio.played).toEqual([]);
  });

  it('включение обратно стирает запись и звучит подтверждением', () => {
    
    const { result } = renderHook(() => useBoardSoundSetting());
    act(() => result.current.setEnabled(false));
    act(() => result.current.setEnabled(true));

    
    expect(result.current.enabled).toBe(true);
    expect(localStorage.getItem(BOARD_SOUND_KEY)).toBeNull();

    
    
    expect(StubAudio.played).toEqual(['/sounds/move.aac']);
    expect(StubAudio.silenced).toHaveLength(4);
  });

  it('перезагрузка читает выключенный звук заново', async () => {
    
    localStorage.setItem(BOARD_SOUND_KEY, 'off');
    vi.resetModules();

    
    const fresh = await import('@/features/board/hooks/sound-store');

    
    expect(fresh.readStoredBoardSound()).toBe(false);
    expect(fresh.useBoardSoundStore.getState().enabled).toBe(false);
  });
});

describe('Звук: синхронизация вкладок', () => {
  it('другая вкладка выключила звук — эта вкладка замолчала', () => {
    
    const { result } = renderHook(() => useBoardSoundSetting());
    expect(result.current.enabled).toBe(true);

    
    act(() => {
      localStorage.setItem(BOARD_SOUND_KEY, 'off');
      window.dispatchEvent(new StorageEvent('storage', { key: BOARD_SOUND_KEY }));
    });

    
    expect(result.current.enabled).toBe(false);
  });

  it('чужой ключ хранилища настройку не трогает', () => {
    
    const { result } = renderHook(() => useBoardSoundSetting());

    
    act(() => {
      localStorage.setItem(BOARD_SOUND_KEY, 'off');
      window.dispatchEvent(new StorageEvent('storage', { key: 'ctp.other.v1' }));
    });

    
    expect(result.current.enabled).toBe(true);
  });

  it('очистка хранилища в другой вкладке возвращает звук', () => {
    
    useBoardSoundStore.setState({ enabled: false });

    
    act(() => {
      localStorage.clear();
      window.dispatchEvent(new StorageEvent('storage', { key: null }));
    });

    
    expect(useBoardSoundStore.getState().enabled).toBe(true);
  });
});

describe('Звук: хранилище недоступно', () => {
  it('доступ к хранилищу бросил — настройка по умолчанию, без падения', () => {
    
    const descriptor = Object.getOwnPropertyDescriptor(window, 'localStorage');
    Object.defineProperty(window, 'localStorage', {
      configurable: true,
      get: () => {
        throw new Error('SecurityError');
      },
    });

    try {
      
      expect(readStoredBoardSound()).toBe(true);
      expect(() => writeStoredBoardSound(false)).not.toThrow();
    } finally {
      if (descriptor) Object.defineProperty(window, 'localStorage', descriptor);
    }
  });
});
