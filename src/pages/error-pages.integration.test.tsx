import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ROUTES } from '@/routes';
import { renderApp } from '@/test/render-app';
import { STR } from '@/ui/strings';


describe('Страницы ошибок', () => {
  it('404: неизвестный адрес показывает иллюстрацию, объяснение и выходы', async () => {
    
    await renderApp('/no-such-page');

    
    expect(await screen.findByText(STR.notFound.title)).toBeInTheDocument();
    expect(screen.getByText(STR.notFound.text)).toBeInTheDocument();
    expect(screen.getByRole('img', { name: STR.notFound.artAlt })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: STR.common.backHome })).toHaveAttribute(
      'href',
      ROUTES.home,
    );
    expect(screen.getByRole('link', { name: STR.common.toTraining })).toHaveAttribute(
      'href',
      ROUTES.trainingRoom,
    );
  });

  it('403: страница живёт по своему адресу и доступна гостю', async () => {
    
    await renderApp(ROUTES.forbidden, { as: null });

    
    expect(await screen.findByText(STR.forbidden.title)).toBeInTheDocument();
    expect(screen.getByText(STR.forbidden.text)).toBeInTheDocument();
    expect(screen.getByRole('img', { name: STR.forbidden.artAlt })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: STR.common.backHome })).toBeInTheDocument();
  });

  it('404: сцена анимирована на вложенных группах, а не на самой картинке', async () => {
    
    await renderApp('/no-such-page');
    const art = await screen.findByRole('img', { name: STR.notFound.artAlt });

    
    
    expect(art.querySelectorAll('[class*="error-art-"]').length).toBeGreaterThan(0);
    expect(art.getAttribute('class') ?? '').not.toContain('error-art-');
  });

  it('403: у запрета есть действие, которое лечит причину', async () => {
    
    await renderApp(ROUTES.forbidden, { as: null });

    
    
    expect(
      await screen.findByRole('heading', { level: 1, name: STR.forbidden.title }),
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: STR.nav.login })).toHaveAttribute('href', ROUTES.login);
  });

  it('404: заголовок идёт в разметке раньше иллюстрации', async () => {
    
    await renderApp('/no-such-page');
    const heading = await screen.findByRole('heading', { level: 1, name: STR.notFound.title });
    const art = screen.getByRole('img', { name: STR.notFound.artAlt });

    
    expect(heading.compareDocumentPosition(art) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it('404: во вкладке названа сама ошибка, а не продукт целиком', async () => {
    
    await renderApp('/no-such-page');
    await screen.findByRole('heading', { level: 1, name: STR.notFound.title });

    
    expect(document.title).toBe(`${STR.notFound.title} — ${STR.appName}`);
  });

  it('403: сцена анимирована на вложенных группах, а не на самой картинке', async () => {
    
    await renderApp(ROUTES.forbidden, { as: null });
    const art = await screen.findByRole('img', { name: STR.forbidden.artAlt });

    
    expect(art.querySelectorAll('[class*="error-art-"]').length).toBeGreaterThan(0);
    expect(art.getAttribute('class') ?? '').not.toContain('error-art-');
  });
});
