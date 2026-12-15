import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import {
  LEGAL_DOC_IDS,
  LEGAL_DOC_PATHS,
  LEGAL_DOC_TITLES,
  LEGAL_FOOTER_DOCS,
} from '@/features/legal/constants';
import { ROUTES } from '@/routes';
import { renderApp } from '@/test/render-app';
import { LEGAL } from '@/ui/legal';
import { STR } from '@/ui/strings';


describe('Правовые документы: страницы', () => {
  it.each(LEGAL_DOC_IDS)('гость открывает документ «%s» и видит его текст', async (id) => {
    await renderApp(LEGAL_DOC_PATHS[id], { as: null });

    const doc = LEGAL.documents[id];
    expect(
      await screen.findByRole('heading', { level: 1, name: new RegExp(doc.title, 'iu') }),
    ).toBeInTheDocument();
    expect(screen.getByText(doc.subtitle)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: STR.legal.back })).toBeInTheDocument();
    expect(document.title).toContain(LEGAL_DOC_TITLES[id]);
  });

  it('политика показывает дату редакции', async () => {
    await renderApp(ROUTES.legalPrivacy, { as: null });
    expect(
      await screen.findByText(STR.legal.revision.replace('{date}', LEGAL.revision)),
    ).toBeInTheDocument();
  });

  it('оферта показывает дату вступления в силу и город', async () => {
    await renderApp(ROUTES.legalOffer, { as: null });
    expect(
      await screen.findByText(STR.legal.effectiveFrom.replace('{date}', LEGAL.revision)),
    ).toBeInTheDocument();
    expect(screen.getByText('г. Брянск')).toBeInTheDocument();
  });

  it('сессия открывает документ без гейта тарифа и видит подвал', async () => {
    await renderApp(ROUTES.legalPrivacy);

    expect(
      await screen.findByRole('heading', {
        level: 1,
        name: new RegExp(LEGAL.documents.privacy.title, 'iu'),
      }),
    ).toBeInTheDocument();
    expect(screen.getByText('1. Общие положения')).toBeInTheDocument();
    const footer = screen.getByRole('navigation', { name: STR.legal.footerAria });
    for (const id of LEGAL_FOOTER_DOCS) {
      expect(footer).toHaveTextContent(LEGAL_DOC_TITLES[id]);
    }
  });

  it('на гостевом экране входа под карточкой стоят правовые ссылки', async () => {
    await renderApp(ROUTES.login, { as: null });

    const footer = await screen.findByRole('navigation', { name: STR.legal.footerAria });
    for (const id of LEGAL_FOOTER_DOCS) {
      expect(footer).toHaveTextContent(LEGAL_DOC_TITLES[id]);
    }
  });

  it('неизвестный адрес под /legal — 404, а не пустой документ', async () => {
    await renderApp('/legal/unknown', { as: null });

    expect(await screen.findByText(STR.notFound.title)).toBeInTheDocument();
  });
});
