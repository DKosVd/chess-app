import { act, renderHook } from '@testing-library/react';
import { Chess } from 'chess.js';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { resetBoardSounds } from '@/features/board/utils/sound';
import { useBoardSoundStore } from '@/features/board/hooks/sound-store';
import { useBoardSound } from '@/features/board/hooks/use-board-sound';




class StubAudio {
  
  static played: string[] = [];
  
  static silenced: string[] = [];
  
  static created: StubAudio[] = [];
  
  static playFailed = false;
  src: string;
  volume = 1;
  muted = false;
  ended = false;
  paused = true;
  preload = '';
  currentTime = 0;

  constructor(src: string) {
    this.src = src;
    StubAudio.created.push(this);
  }

  play(): Promise<void> {
    (this.muted ? StubAudio.silenced : StubAudio.played).push(this.src);
    this.paused = false;
    return StubAudio.playFailed ? Promise.reject(new Error('NotAllowedError')) : Promise.resolve();
  }

  pause(): void {
    this.paused = true;
  }
}


function after(...moves: string[]): string {
  const chess = new Chess();
  for (const move of moves) chess.move(move);
  return chess.fen();
}


function tick(): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, 0));
}

const START = after();
const AFTER_E4 = after('e4');
const AFTER_CAPTURE = after('e4', 'd5', 'exd5');

beforeEach(() => {
  localStorage.clear();
  StubAudio.played = [];
  StubAudio.silenced = [];
  StubAudio.created = [];
  StubAudio.playFailed = false;
  vi.stubGlobal('Audio', StubAudio);
  resetBoardSounds();
  useBoardSoundStore.setState({ enabled: true });
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('Звук на доске', () => {
  it('ход звучит ходом', () => {
    
    const { rerender } = renderHook(({ fen }) => useBoardSound(fen), {
      initialProps: { fen: START },
    });

    
    act(() => rerender({ fen: AFTER_E4 }));

    
    expect(StubAudio.played).toEqual(['/sounds/move.aac']);
  });

  it('взятие звучит взятием', () => {
    
    const { rerender } = renderHook(({ fen }) => useBoardSound(fen), {
      initialProps: { fen: after('e4', 'd5') },
    });

    
    act(() => rerender({ fen: AFTER_CAPTURE }));

    
    expect(StubAudio.played).toEqual(['/sounds/capture.aac']);
  });

  it('смена позиции без хода (новая задача, вставленный FEN) молчит', () => {
    
    const { rerender } = renderHook(({ fen }) => useBoardSound(fen), {
      initialProps: { fen: START },
    });

    
    act(() => rerender({ fen: after('e4', 'e5', 'Nf3') }));

    
    expect(StubAudio.played).toEqual([]);
  });

  it('выключенный звук глушит доску, а его включение само по себе не играет', () => {
    
    useBoardSoundStore.setState({ enabled: false });
    const { rerender } = renderHook(({ fen }) => useBoardSound(fen), {
      initialProps: { fen: START },
    });

    
    act(() => rerender({ fen: AFTER_E4 }));
    expect(StubAudio.played).toEqual([]);

    
    act(() => useBoardSoundStore.setState({ enabled: true }));
    act(() => rerender({ fen: AFTER_E4 }));

    
    expect(StubAudio.played).toEqual([]);

    act(() => rerender({ fen: after('e4', 'e5') }));
    expect(StubAudio.played).toEqual(['/sounds/move.aac']);
  });

  it('первое действие человека разблокирует звук заранее и беззвучно', async () => {
    
    renderHook(({ fen }) => useBoardSound(fen), { initialProps: { fen: START } });

    
    act(() => window.dispatchEvent(new Event('pointerdown')));
    await tick();

    
    
    expect(new Set(StubAudio.silenced)).toEqual(
      new Set(['/sounds/move.aac', '/sounds/capture.aac']),
    );
    expect(StubAudio.silenced).toHaveLength(4);
    expect(StubAudio.played).toEqual([]);
  });

  it('клавиатура разблокирует звук так же, как мышь', async () => {
    
    renderHook(({ fen }) => useBoardSound(fen), { initialProps: { fen: START } });

    
    act(() => window.dispatchEvent(new Event('keydown')));
    await tick();

    
    expect(new Set(StubAudio.silenced)).toEqual(
      new Set(['/sounds/move.aac', '/sounds/capture.aac']),
    );
    expect(StubAudio.played).toEqual([]);
  });

  it('выключенный звук не греется: файлы не тянем и элементы не плодим', async () => {
    
    useBoardSoundStore.setState({ enabled: false });
    renderHook(({ fen }) => useBoardSound(fen), { initialProps: { fen: START } });

    
    act(() => window.dispatchEvent(new Event('pointerdown')));
    await tick();

    
    expect(StubAudio.created).toEqual([]);
    expect(StubAudio.played).toEqual([]);
  });

  it('отказ прогрева — следующее действие человека пробует снова', async () => {
    
    StubAudio.playFailed = true;
    renderHook(({ fen }) => useBoardSound(fen), { initialProps: { fen: START } });
    act(() => window.dispatchEvent(new Event('pointerdown')));
    await tick();
    expect(StubAudio.silenced).toHaveLength(4);

    
    StubAudio.playFailed = false;
    act(() => window.dispatchEvent(new Event('pointerdown')));
    await tick();

    
    expect(StubAudio.silenced).toHaveLength(8);
    expect(StubAudio.created).toHaveLength(4);
  });
});
