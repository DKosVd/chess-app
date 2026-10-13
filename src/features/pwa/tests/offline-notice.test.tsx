import { act, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { markReachable, resetConnectionForTests } from '@/lib/connection';
import { STR } from '@/ui/strings';
import { OfflineNotice } from '@/features/pwa/components/offline-notice';
import { probeConnection } from '@/features/pwa/utils/probe-connection';
import { PROBE_INTERVAL } from '@/features/pwa/hooks/use-online';



vi.mock('@/features/pwa/utils/probe-connection', () => ({ probeConnection: vi.fn() }));




function setOnLine(value: boolean): void {
  Object.defineProperty(window.navigator, 'onLine', { configurable: true, get: () => value });
}


function fire(type: 'offline' | 'online' | 'visibilitychange'): void {
  act(() => {
    if (type === 'visibilitychange') document.dispatchEvent(new Event(type));
    else window.dispatchEvent(new Event(type));
  });
}

beforeEach(() => {
  setOnLine(true);
  resetConnectionForTests();
  vi.mocked(probeConnection).mockReset();
});

describe('Предупреждение об отсутствии сети', () => {
  it('скрыто, когда сеть есть', () => {
    render(<OfflineNotice />);

    expect(screen.queryByRole('status')).toBeNull();
  });

  it('появляется при событии offline и исчезает при online', () => {
    render(<OfflineNotice />);

    setOnLine(false);
    fire('offline');
    expect(screen.getByRole('status')).toHaveTextContent(STR.pwa.offline);

    setOnLine(true);
    fire('online');
    expect(screen.queryByRole('status')).toBeNull();
  });

  it('пропущенное событие online не оставляет полосу навсегда: возврат к вкладке перечитывает состояние', () => {
    
    render(<OfflineNotice />);
    setOnLine(false);
    fire('offline');
    expect(screen.getByRole('status')).toBeInTheDocument();

    
    
    setOnLine(true);
    fire('visibilitychange');

    
    expect(screen.queryByRole('status')).toBeNull();
  });

  it('ответ сервера снимает полосу, даже если браузер считает, что сети нет', () => {
    
    render(<OfflineNotice />);
    setOnLine(false);
    fire('offline');
    expect(screen.getByRole('status')).toBeInTheDocument();

    
    act(() => {
      markReachable();
    });

    
    expect(screen.queryByRole('status')).toBeNull();
  });

  it('пока браузер молчит про сеть, связь проверяем запросом — ответ снимает полосу', async () => {
    
    let answer: (() => void) | null = null;
    vi.mocked(probeConnection).mockImplementation(
      () =>
        new Promise<void>((resolve) => {
          answer = () => {
            markReachable();
            resolve();
          };
        }),
    );
    render(<OfflineNotice />);
    setOnLine(false);
    fire('offline');

    
    expect(screen.getByRole('status')).toBeInTheDocument();
    expect(vi.mocked(probeConnection)).toHaveBeenCalled();

    
    await act(async () => {
      answer?.();
    });

    
    expect(screen.queryByRole('status')).toBeNull();
  });

  it('пока полоса висит, проверка связи повторяется по таймеру', async () => {
    
    vi.useFakeTimers();
    try {
      vi.mocked(probeConnection).mockImplementation(async () => undefined);
      render(<OfflineNotice />);
      setOnLine(false);
      fire('offline');
      expect(vi.mocked(probeConnection)).toHaveBeenCalledTimes(1);

      
      await act(async () => {
        await vi.advanceTimersByTimeAsync(PROBE_INTERVAL);
      });

      
      expect(vi.mocked(probeConnection)).toHaveBeenCalledTimes(2);
    } finally {
      vi.useRealTimers();
    }
  });
});
