import { describe, expect, it } from 'vitest';
import {
  isOnline,
  markReachable,
  markUnreachable,
  resetConnectionForTests,
  setBrowserOnline,
  subscribeConnection,
} from './connection';




function watch(): { calls: number; off: () => void } {
  const state = { calls: 0, off: () => undefined as void };
  state.off = subscribeConnection(() => {
    state.calls += 1;
  });
  return state;
}

describe('Соединение: состояние', () => {
  it('слово браузера решает, когда доказательств нет', () => {
    
    resetConnectionForTests();

    
    setBrowserOnline(false);
    expect(isOnline()).toBe(false);

    
    setBrowserOnline(true);
    expect(isOnline()).toBe(true);
    resetConnectionForTests();
  });

  it('ответ сервера важнее слова браузера: сеть есть, даже если браузер молчит', () => {
    
    resetConnectionForTests();
    setBrowserOnline(false);

    
    markReachable();

    
    expect(isOnline()).toBe(true);
    resetConnectionForTests();
  });

  it('ошибка связи снимает доказательство: новую потерю снова решает браузер', () => {
    
    resetConnectionForTests();
    setBrowserOnline(false);
    markReachable();
    expect(isOnline()).toBe(true);

    
    markUnreachable();

    
    expect(isOnline()).toBe(false);
    resetConnectionForTests();
  });

  it('сообщения подписчикам идут только на смену состояния', () => {
    
    resetConnectionForTests();
    setBrowserOnline(false);
    const state = watch();

    
    markReachable();
    markReachable();
    setBrowserOnline(true);

    
    expect(state.calls).toBe(2);
    state.off();
    resetConnectionForTests();
  });
});
