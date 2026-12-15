import { describe, expect, it } from 'vitest';
import { parseCookieConsent } from '@/features/cookie-consent/utils/cookie-consent-mode';


describe('Согласие на cookie: запись в хранилище', () => {
  it('читает своё решение с датой и редакцией', () => {
    const raw = JSON.stringify({
      choice: 'granted',
      at: '2026-12-15T10:00:00.000Z',
      revision: '15.12.2026',
    });
    expect(parseCookieConsent(raw)).toEqual({
      choice: 'granted',
      at: '2026-12-15T10:00:00.000Z',
      revision: '15.12.2026',
    });
  });

  it('всё незнакомое — «ещё не выбирал»: согласием это не считается', () => {
    expect(parseCookieConsent(null)).toBeNull();
    expect(parseCookieConsent('')).toBeNull();
    expect(parseCookieConsent('not json')).toBeNull();
    expect(parseCookieConsent('"granted"')).toBeNull();
    expect(
      parseCookieConsent(JSON.stringify({ choice: 'maybe', at: 'x', revision: 'y' })),
    ).toBeNull();
    expect(parseCookieConsent(JSON.stringify({ choice: 'granted' }))).toBeNull();
  });
});
