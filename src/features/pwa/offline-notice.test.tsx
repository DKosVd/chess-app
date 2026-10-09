import { act, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { STR } from '@/ui/strings';
import { OfflineNotice } from './offline-notice';


describe('Предупреждение об отсутствии сети', () => {
  it('скрыто, когда сеть есть', () => {
    render(<OfflineNotice />);

    expect(screen.queryByRole('status')).toBeNull();
  });

  it('появляется при событии offline и исчезает при online', () => {
    render(<OfflineNotice />);

    act(() => {
      window.dispatchEvent(new Event('offline'));
    });
    expect(screen.getByRole('status')).toHaveTextContent(STR.pwa.offline);

    act(() => {
      window.dispatchEvent(new Event('online'));
    });
    expect(screen.queryByRole('status')).toBeNull();
  });
});
