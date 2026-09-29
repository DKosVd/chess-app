import { renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useMediaRefresh } from './use-media-refresh';
import type { VideoSource } from './video-source';



const NOW_MS = 1_800_000_000_000;


function source(expiresAtEpochSeconds: number | null, url = 'https://cdn.example/v.mp4') {
  return { url, frame: 'video' as const, expiresAtEpochSeconds } satisfies VideoSource;
}

describe('Видео: обновление ссылки', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(NOW_MS));
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('срока нет — ждать нечего, обновление молчит', () => {
    
    const refresh = vi.fn();

    
    renderHook(() => useMediaRefresh(source(null), refresh));
    vi.advanceTimersByTime(3_600_000);

    
    expect(refresh).not.toHaveBeenCalled();
  });

  it('некуда просить — отказ не выдаётся за успех', () => {
    
    const { result } = renderHook(() => useMediaRefresh(source(null)));

    
    expect(result.current()).toBe(false);
  });

  it('срок вышел — просит свежую сразу и только один раз на адрес', () => {
    
    const refresh = vi.fn();

    
    const { result } = renderHook(() =>
      useMediaRefresh(source(Math.floor(NOW_MS / 1000) - 10), refresh),
    );

    
    
    expect(refresh).toHaveBeenCalledTimes(1);
    expect(result.current()).toBe(false);
    expect(refresh).toHaveBeenCalledTimes(1);
  });

  it('срок впереди — просит к моменту истечения, а не раньше', () => {
    
    const refresh = vi.fn();
    renderHook(() => useMediaRefresh(source(Math.floor(NOW_MS / 1000) + 30), refresh));

    
    vi.advanceTimersByTime(29_000);
    expect(refresh).not.toHaveBeenCalled();

    
    vi.advanceTimersByTime(1_000);
    expect(refresh).toHaveBeenCalledTimes(1);
  });

  it('отказ плеера просит свежую один раз, дальше решение за поверхностью', () => {
    
    const refresh = vi.fn();
    const { result } = renderHook(() => useMediaRefresh(source(null), refresh));

    
    expect(result.current()).toBe(true);
    expect(result.current()).toBe(false);
    expect(refresh).toHaveBeenCalledTimes(1);
  });

  it('пришёл новый адрес — разрешение спрашивать сбрасывается', () => {
    
    const refresh = vi.fn();
    const { result, rerender } = renderHook(({ s }) => useMediaRefresh(s, refresh), {
      initialProps: { s: source(null) },
    });
    expect(result.current()).toBe(true);

    
    rerender({ s: source(null, 'https://cdn.example/v2.mp4') });

    
    expect(result.current()).toBe(true);
    expect(refresh).toHaveBeenCalledTimes(2);
  });
});
