import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  BOARD_SOUND_VOLUME,
  playBoardSound,
  primeBoardSounds,
  resetBoardSounds,
} from '@/features/board/utils/sound';



const MOVE_SRC = '/sounds/move.aac';
const CAPTURE_SRC = '/sounds/capture.aac';


function tick(): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, 0));
}


class StubAudio {
  static created: StubAudio[] = [];
  static playFailed = false;
  
  static throwOnFirstPlay = false;
  
  static holdPlay = false;
  src: string;
  volume = 1;
  muted = false;
  ended = false;
  paused = true;
  preload = '';
  currentTime = 0;
  
  plays: string[] = [];
  
  silenced: string[] = [];
  pauses = 0;

  constructor(src: string) {
    this.src = src;
    StubAudio.created.push(this);
  }

  play(): Promise<void> {
    if (StubAudio.throwOnFirstPlay) {
      StubAudio.throwOnFirstPlay = false;
      throw new Error('NotAllowedError');
    }
    (this.muted ? this.silenced : this.plays).push(this.src);
    this.paused = false;
    
    if (StubAudio.holdPlay) return new Promise(() => {});
    return StubAudio.playFailed ? Promise.reject(new Error('NotAllowedError')) : Promise.resolve();
  }

  pause(): void {
    this.pauses += 1;
    this.paused = true;
  }
}


function playersOf(src: string): StubAudio[] {
  return StubAudio.created.filter((player) => player.src === src);
}

beforeEach(() => {
  StubAudio.created = [];
  StubAudio.playFailed = false;
  StubAudio.throwOnFirstPlay = false;
  StubAudio.holdPlay = false;
  vi.stubGlobal('Audio', StubAudio);
  
  
  resetBoardSounds();
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('Пул проигрывателей звука', () => {
  it('каждому звуку — свой файл, пул из двух проигрывателей и громкость доски', () => {
    
    playBoardSound('move');
    playBoardSound('capture');

    
    const moves = playersOf(MOVE_SRC);
    expect(moves).toHaveLength(2);
    expect(playersOf(CAPTURE_SRC)).toHaveLength(2);
    for (const player of [...moves, ...playersOf(CAPTURE_SRC)]) {
      expect(player.volume).toBe(BOARD_SOUND_VOLUME);
      expect(player.preload).toBe('auto');
    }

    
    expect(moves[0]?.plays).toEqual([MOVE_SRC]);
    expect(moves[1]?.plays).toEqual([]);
    expect(playersOf(CAPTURE_SRC)[0]?.plays).toEqual([CAPTURE_SRC]);
  });

  it('доигравший проигрыватель берётся первым: хвост звука не обрезается', () => {
    
    playBoardSound('move');
    const first = playersOf(MOVE_SRC)[0];
    if (!first) throw new Error('Проигрывателя нет');
    first.ended = true;

    
    playBoardSound('move');

    
    expect(first.plays).toHaveLength(2);
    expect(StubAudio.created).toHaveLength(2);
  });

  it('когда заняты оба, звуки идут по кругу, а не рвут первый проигрыватель', () => {
    
    playBoardSound('move');
    playBoardSound('move');
    const [first, second] = playersOf(MOVE_SRC);
    if (!first || !second) throw new Error('Пула нет');
    first.paused = false;
    second.paused = false;

    
    playBoardSound('move');
    playBoardSound('move');
    playBoardSound('move');
    playBoardSound('move');

    
    expect(first.plays).toHaveLength(3);
    expect(second.plays).toHaveLength(3);
  });

  it('звук начинается с начала: повторный ход не продолжает предыдущий', () => {
    
    playBoardSound('move');
    const player = playersOf(MOVE_SRC)[0];
    if (!player) throw new Error('Проигрывателя нет');
    player.currentTime = 12;
    player.ended = true;

    
    playBoardSound('move');

    
    expect(player.currentTime).toBe(0);
  });

  it('проигрыватель не готов к перемотке — звук всё равно играет', () => {
    
    playBoardSound('move');
    const player = playersOf(MOVE_SRC)[0];
    if (!player) throw new Error('Проигрывателя нет');
    Object.defineProperty(player, 'currentTime', {
      configurable: true,
      get: () => 3,
      set: () => {
        throw new Error('InvalidStateError');
      },
    });
    player.ended = true;

    
    expect(() => playBoardSound('move')).not.toThrow();
    expect(player.plays).toHaveLength(2);
  });
});

describe('Медиа недоступно', () => {
  it('создание проигрывателя бросило — доска молчит и не падает', () => {
    
    class BrokenAudio {
      constructor() {
        throw new Error('NotAllowedError');
      }
    }
    vi.stubGlobal('Audio', BrokenAudio as unknown as typeof Audio);
    resetBoardSounds();

    
    expect(() => playBoardSound('move')).not.toThrow();
    expect(() => primeBoardSounds()).not.toThrow();
    expect(primeBoardSounds()).toBe(false);
    expect(StubAudio.created).toHaveLength(0);
  });

  it('отказ браузера в воспроизведении не всплывает наружу', async () => {
    
    StubAudio.playFailed = true;

    
    expect(() => playBoardSound('move')).not.toThrow();

    
    await tick();
    expect(playersOf(MOVE_SRC)[0]?.plays).toEqual([MOVE_SRC]);
  });
});

describe('Прогрев звука на жесте человека', () => {
  it('первый жест разблокирует оба звука беззвучно и только один раз', async () => {
    
    primeBoardSounds();
    await tick();

    
    expect(StubAudio.created).toHaveLength(4);
    for (const player of StubAudio.created) {
      expect(player.silenced).toEqual([player.src]);
      expect(player.plays).toEqual([]);
      expect(player.pauses).toBe(1);
      expect(player.currentTime).toBe(0);
      expect(player.muted).toBe(false);
    }

    
    primeBoardSounds();
    await tick();

    
    expect(StubAudio.created).toHaveLength(4);
    expect(StubAudio.created.every((player) => player.silenced.length === 1)).toBe(true);
  });

  it('после прогрева ход звучит сразу и со звуком', async () => {
    
    primeBoardSounds();
    await tick();

    
    playBoardSound('move');

    
    expect(StubAudio.created).toHaveLength(4);
    expect(playersOf(MOVE_SRC)[0]?.plays).toEqual([MOVE_SRC]);
  });

  it('настоящий звук не может уйти в приглушённый элемент прогрева', () => {
    
    StubAudio.holdPlay = true;
    primeBoardSounds();

    
    playBoardSound('move');

    
    const player = playersOf(MOVE_SRC)[0];
    expect(player?.plays).toEqual([MOVE_SRC]);
    expect(player?.muted).toBe(false);
  });

  it('браузер отклонил беззвучный прогрев — следующее действие попробует снова', async () => {
    
    StubAudio.playFailed = true;

    
    expect(primeBoardSounds()).toBe(true);

    
    await tick();
    expect(StubAudio.created).toHaveLength(4);
    expect(StubAudio.created.every((player) => player.muted === false)).toBe(true);

    
    StubAudio.playFailed = false;
    expect(primeBoardSounds()).toBe(true);
    await tick();

    
    expect(StubAudio.created.every((player) => player.silenced.length === 2)).toBe(true);
  });

  it('элемент, который бросил на прогреве, не мешает прогреться остальным', () => {
    
    StubAudio.throwOnFirstPlay = true;

    
    expect(primeBoardSounds()).toBe(true);
    expect(StubAudio.created.filter((player) => player.silenced.length === 1)).toHaveLength(3);
  });
});
