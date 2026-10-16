import { screen } from '@testing-library/react';
import { HttpResponse, http } from 'msw';
import { describe, expect, it } from 'vitest';
import type { CourseCardPage } from '@/api/catalog';
import { CATALOG_COURSE_CARDS } from '@/mocks/data/catalog';
import { ROUTES } from '@/routes';
import {
  CARD_COVER_BOX,
  COURSE_CARD_TEXT_BOX,
  COURSE_CARD_TEXT_LINE,
  COURSE_CARD_TITLE_BOX,
  COURSE_CARD_TITLE_LINE,
  COURSE_PAGE_SIZE,
} from '@/features/catalog/constants';
import { renderApp } from '@/test/render-app';
import { server } from '@/test/setup-tests';




const [sample] = CATALOG_COURSE_CARDS;
const shortCard = { ...sample, title: 'Вилки', description: 'Коротко.' };
const longCard = {
  ...sample,
  title: 'Тактика: вилки, связки и открытые нападения в миттельшпиле',
  description:
    'Длинное пояснение про то, как считать форсированные линии, где искать вилки и почему связка сильнее выигрыша темпа.',
};

function stubCards() {
  server.use(
    http.get('/api/v1/catalog/courses', () =>
      HttpResponse.json({
        items: [shortCard, longCard],
        page: 1,
        pageSize: COURSE_PAGE_SIZE,
        total: 2,
      } satisfies CourseCardPage),
    ),
  );
}


function byClass(fragment: string): HTMLElement[] {
  
  
  
  return Array.from(document.querySelectorAll<HTMLElement>('div, p, span, h1, h2, h3, h4')).filter(
    (node) => node.className.includes(fragment),
  );
}

describe('Каталог: ряд карточек', () => {
  it('карточка горизонтальная и занимает половину ряда', async () => {
    
    stubCards();

    
    await renderApp(ROUTES.catalog, { as: 'lite' });
    await screen.findByText(shortCard.title);

    
    
    
    
    const grid = screen.getByText(shortCard.title).closest('ul');
    expect(grid?.className).toContain('lg:grid-cols-2');
    expect(grid?.className).toContain('gap-4');
    expect(grid?.className).not.toContain('xl:grid-cols-6');

    
    
    const cover = screen
      .getByText(shortCard.title)
      .closest('div[class*="rounded-lg"]')
      ?.querySelector<HTMLElement>('[data-cover]');
    expect(cover).not.toBeNull();
    expect(cover?.className).toContain('aspect-[4/3]');
    expect(cover?.className).toContain('shrink-0');
    expect(cover?.className).toContain(CARD_COVER_BOX);
    expect(cover?.querySelector('img')?.className).toContain('object-contain');

    
    const card = cover?.closest('div[class*="rounded-lg"]');
    expect(card?.className).toContain('flex-row');
  });

  it('под заголовок и пояснение зарезервированы строки — у короткого и у длинного текста', async () => {
    
    stubCards();

    
    await renderApp(ROUTES.catalog, { as: 'lite' });
    await screen.findByText(shortCard.title);
    await screen.findByText(longCard.title);

    
    const titles = byClass('min-h-[2.5em]');
    expect(titles).toHaveLength(2);
    for (const title of titles) {
      
      
      expect(title.className).toContain('min-h-[2.5em]');
      expect(title.className).toContain('line-clamp-2');
      expect(title.className).toContain(COURSE_CARD_TITLE_LINE);
    }

    const texts = byClass('min-h-[2.75em]');
    expect(texts).toHaveLength(2);
    for (const text of texts) {
      expect(text.className).toContain('min-h-[2.75em]');
      expect(text.className).toContain('line-clamp-2');
      expect(text.className).toContain(COURSE_CARD_TEXT_LINE);
    }

    
    expect(COURSE_CARD_TITLE_BOX).toContain(COURSE_CARD_TITLE_LINE);
    expect(COURSE_CARD_TEXT_BOX).toContain(COURSE_CARD_TEXT_LINE);
  });

  it('карточки растянуты по ряду: нижний блок (прогресс и кнопка) стоит на одной линии', async () => {
    
    stubCards();

    
    await renderApp(ROUTES.catalog, { as: 'lite' });
    await screen.findByText(shortCard.title);

    
    
    
    
    const cards = [shortCard, longCard].map((course) => {
      
      
      const card = screen.getByText(course.title).closest('div[class*="rounded-lg"]');
      expect(card).not.toBeNull();
      return card as HTMLElement;
    });
    expect(cards).toHaveLength(2);
    for (const card of cards) {
      expect(card.className).toContain('h-full');
      const content = card.querySelector<HTMLElement>('div[class*="mt-auto"]');
      expect(content).not.toBeNull();
      
      expect(content?.querySelector('a')?.className).toContain('w-full');
    }
  });

  it('вид и цвет курса стоят одной строкой: перенос сдвинул бы заголовки соседей', async () => {
    
    stubCards();

    
    await renderApp(ROUTES.catalog, { as: 'lite' });
    await screen.findByText(shortCard.title);

    
    const kinds = document.querySelectorAll('span.rounded-full');
    expect(kinds.length).toBeGreaterThan(0);
    for (const kind of kinds) {
      expect(kind.parentElement?.className).not.toContain('flex-wrap');
    }
  });
});
