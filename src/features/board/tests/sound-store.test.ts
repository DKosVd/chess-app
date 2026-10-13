import { describe, expect, it } from 'vitest';
import {
  BOARD_SOUND_KEY,
  readStoredBoardSound,
  sanitizeBoardSound,
  writeStoredBoardSound,
} from '@/features/board/hooks/sound-store';



describe('Звук из хранилища', () => {
  it('нет записи — звук включён', () => {
    
    expect(sanitizeBoardSound(null)).toBe(true);
  });

  it('запись «off» выключает звук', () => {
    
    expect(sanitizeBoardSound('off')).toBe(false);
  });

  it('мусор в хранилище читается как «включено»', () => {
    
    expect(sanitizeBoardSound('on')).toBe(true);
    expect(sanitizeBoardSound('OFF')).toBe(true);
    expect(sanitizeBoardSound(' off ')).toBe(true);
    expect(sanitizeBoardSound('false')).toBe(true);
    expect(sanitizeBoardSound('')).toBe(true);
  });
});

describe('Звук вне браузера', () => {
  it('хранилища нет — звук включён, запись не падает', () => {
    
    expect(readStoredBoardSound()).toBe(true);
    expect(() => writeStoredBoardSound(false)).not.toThrow();
    expect(() => writeStoredBoardSound(true)).not.toThrow();
  });
});

describe('Ключ настройки', () => {
  it('версионирован и без привязки к пользователю', () => {
    
    expect(BOARD_SOUND_KEY).toBe('ctp.boardSound.v1');
  });
});
