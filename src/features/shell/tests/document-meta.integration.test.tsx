import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { SITE_ORIGIN } from '@/constants';
import { ROUTES } from '@/routes';
import { renderApp } from '@/test/render-app';
import { STR } from '@/ui/strings';


describe('Мета документа по адресу', () => {
  it('публичный документ получает свой description и canonical', async () => {
    await renderApp(ROUTES.legalPrivacy, { as: null });
    await screen.findByRole('heading', { level: 1 });

    expect(document.head.querySelector('link[rel="canonical"]')?.getAttribute('href')).toBe(
      `${SITE_ORIGIN}${ROUTES.legalPrivacy}`,
    );
    expect(document.head.querySelector('meta[name="description"]')?.getAttribute('content')).toBe(
      STR.legal.metaDescription.replace('{doc}', STR.legal.docs.privacy),
    );
    expect(document.head.querySelector('meta[name="robots"]')).toBeNull();
  });

  it('на экране входа — noindex, без canonical и с общим описанием', async () => {
    await renderApp(ROUTES.login, { as: null });
    await screen.findByLabelText(STR.auth.emailLabel);

    expect(document.head.querySelector('meta[name="robots"]')?.getAttribute('content')).toBe(
      'noindex, nofollow',
    );
    expect(document.head.querySelector('link[rel="canonical"]')).toBeNull();
    expect(document.head.querySelector('meta[name="description"]')?.getAttribute('content')).toBe(
      STR.meta.description,
    );
  });
});
