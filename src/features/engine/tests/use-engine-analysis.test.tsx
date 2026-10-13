import { act, renderHook, waitFor } from '@testing-library/react';
import { DEFAULT_POSITION } from 'chess.js';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { EngineEval } from '@/features/engine/utils/engine-client';
import { useEngineAnalysis } from '@/features/engine/hooks/use-engine-analysis';



const engine = vi.hoisted(() => ({
  analyzePosition: vi.fn(),
  isEngineSupported: vi.fn(() => true),
}));

vi.mock('@/features/engine/utils/engine-client', () => ({
  analyzePosition: engine.analyzePosition,
  isEngineSupported: engine.isEngineSupported,
  EngineUnsupportedError: class EngineUnsupportedError extends Error {},
}));

const { EngineUnsupportedError } = await import('@/features/engine/utils/engine-client');

const FEN = DEFAULT_POSITION;


const EVAL: EngineEval = {
  score: { kind: 'cp', value: 34 },
  depth: 18,
  pv: ['e2e4'],
  lines: [],
  complete: true,
};


function manualSearch() {
  let resolve: (evaluation: EngineEval) => void = () => undefined;
  let reject: (error: unknown) => void = () => undefined;
  const promise = new Promise<EngineEval>((ok, fail) => {
    resolve = ok;
    reject = fail;
  });
  const cancel = vi.fn();
  return { handle: { promise, cancel }, resolve, reject, cancel };
}

describe('Движок: анализ позиции', () => {
  beforeEach(() => {
    engine.analyzePosition.mockReset();
    engine.isEngineSupported.mockReturnValue(true);
  });

  it('без позиции поиска нет вовсе', () => {
    
    const { result } = renderHook(() => useEngineAnalysis(null));

    
    expect(result.current.status).toBe('idle');
    expect(result.current.evaluation).toBeNull();
    expect(engine.analyzePosition).not.toHaveBeenCalled();
  });

  it('браузер без Worker — честный статус unsupported', () => {
    
    engine.isEngineSupported.mockReturnValue(false);

    
    const { result } = renderHook(() => useEngineAnalysis(FEN));

    
    expect(result.current.status).toBe('unsupported');
    expect(engine.analyzePosition).not.toHaveBeenCalled();
  });

  it('идёт поиск, оценка обновляется по прогрессу, затем статус ready', async () => {
    
    const search = manualSearch();
    engine.analyzePosition.mockReturnValue(search.handle);

    
    const { result } = renderHook(() => useEngineAnalysis(FEN));

    
    expect(engine.analyzePosition).toHaveBeenCalledWith(expect.objectContaining({ fen: FEN }));
    await waitFor(() => expect(result.current.status).toBe('loading'));

    
    act(() => {
      const options = engine.analyzePosition.mock.calls[0]?.[0] as {
        onProgress?: (evaluation: EngineEval) => void;
      };
      options.onProgress?.(EVAL);
    });

    
    expect(result.current.evaluation).toEqual(EVAL);
    expect(result.current.status).toBe('loading');

    
    await act(async () => search.resolve({ ...EVAL, depth: 20 }));

    
    expect(result.current.status).toBe('ready');
    expect(result.current.evaluation?.depth).toBe(20);
  });

  it('сбой движка — статус error, а «нет Worker» — unsupported', async () => {
    
    const failed = manualSearch();
    engine.analyzePosition.mockReturnValue(failed.handle);

    
    const { result, unmount } = renderHook(() => useEngineAnalysis(FEN));
    await act(async () => {
      failed.reject(new Error('worker умер'));
    });

    
    expect(result.current.status).toBe('error');
    unmount();

    
    const unsupported = manualSearch();
    engine.analyzePosition.mockReturnValue(unsupported.handle);

    
    const second = renderHook(() => useEngineAnalysis(FEN));
    await act(async () => {
      unsupported.reject(new EngineUnsupportedError());
    });

    
    expect(second.result.current.status).toBe('unsupported');
  });

  it('смена позиции отменяет прежний поиск', async () => {
    
    const first = manualSearch();
    engine.analyzePosition.mockReturnValue(first.handle);
    const { rerender, unmount } = renderHook(({ fen }) => useEngineAnalysis(fen), {
      initialProps: { fen: FEN },
    });
    await waitFor(() => expect(engine.analyzePosition).toHaveBeenCalledTimes(1));

    
    const next = manualSearch();
    engine.analyzePosition.mockReturnValue(next.handle);
    rerender({ fen: '8/8/8/8/8/8/8/K6k w - - 0 1' });

    
    await waitFor(() => expect(first.cancel).toHaveBeenCalledTimes(1));
    expect(engine.analyzePosition).toHaveBeenCalledTimes(2);

    
    unmount();
    expect(next.cancel).toHaveBeenCalledTimes(1);
  });

  it('после ухода со страницы ответы движка уже не трогают состояние', async () => {
    
    const search = manualSearch();
    engine.analyzePosition.mockReturnValue(search.handle);
    const { result, unmount } = renderHook(() => useEngineAnalysis(FEN));
    await waitFor(() => expect(result.current.status).toBe('loading'));

    
    unmount();
    act(() => {
      const options = engine.analyzePosition.mock.calls[0]?.[0] as {
        onProgress?: (evaluation: EngineEval) => void;
      };
      options.onProgress?.(EVAL);
    });
    await act(async () => search.resolve(EVAL));

    
    expect(result.current.evaluation).toBeNull();
    expect(result.current.status).toBe('loading');
  });

  it('поздний сбой движка после ухода тоже не трогает состояние', async () => {
    
    const search = manualSearch();
    engine.analyzePosition.mockReturnValue(search.handle);
    const { result, unmount } = renderHook(() => useEngineAnalysis(FEN));
    await waitFor(() => expect(result.current.status).toBe('loading'));

    
    unmount();
    await act(async () => search.reject(new Error('поздний сбой')));

    
    expect(result.current.status).toBe('loading');
  });
});
