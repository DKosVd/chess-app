import { screen, within } from '@testing-library/react';
import { HttpResponse, http } from 'msw';
import { describe, expect, it } from 'vitest';
import type { CourseCard } from '@/api/catalog';
import { server } from '@/test/setup-tests';
import { renderApp } from '@/test/render-app';
import { STR } from '@/ui/strings';




const LEARNING_COURSE: CourseCard = {
  id: 'eeeeeeee-ffff-4aaa-8bbb-cccccccccccc',
  title: 'Ферзевый эндшпиль',
  description: 'Как играть ферзём в эндшпиле.',
  authorName: 'Редакция',
  kind: 'ENDGAME',
  color: 'BOTH',
  language: 'ru',
  ratingMin: null,
  ratingMax: null,
  coverUrl: null,
  tags: ['endgame', 'queen'],
  estimatedMinutes: 20,
  premium: false,
  priceCents: null,
  chapterCount: 1,
  variationCount: 4,
  progressPercent: 100,
  status: 'PUBLISHED',
};


function mockCourses(progressPercent: number, premium = false) {
  server.use(
    http.get('/api/v1/catalog/courses', () =>
      HttpResponse.json({
        items: [{ ...LEARNING_COURSE, progressPercent, premium }],
        page: 1,
        pageSize: 12,
        total: 1,
      }),
    ),
  );
}


function courseCard(): HTMLElement {
  const title = screen.getByText(LEARNING_COURSE.title);
  const card = title.closest('li');
  if (!card) throw new Error('Карточка курса не найдена');
  return card;
}

describe('Каталог: состояние завершения курса', () => {
  it('изученный курс отмечает галочкой и словом, а не процентом', async () => {
    
    mockCourses(100);

    
    await renderApp('/catalog');
    await screen.findByText(LEARNING_COURSE.title);

    
    expect(within(courseCard()).getByText(STR.catalog.card.learned)).toBeInTheDocument();
    expect(within(courseCard()).queryByText(STR.catalog.card.trained)).toBeNull();
    
    expect(within(courseCard()).queryByRole('progressbar')).toBeNull();
  });

  it('сколько линий выучено — числом рядом со статусом курса', async () => {
    
    
    server.use(
      http.get('/api/v1/catalog/courses', () =>
        HttpResponse.json({
          items: [{ ...LEARNING_COURSE, progressPercent: 50, variationCount: 4 }],
          page: 1,
          pageSize: 12,
          total: 1,
        }),
      ),
    );

    
    await renderApp('/catalog');
    await screen.findByText(LEARNING_COURSE.title);

    
    
    
    const card = courseCard();
    expect(within(card).getByText('2 / 4')).toBeInTheDocument();
    expect(within(card).getByText(new RegExp(STR.catalog.card.learnedLines))).toBeInTheDocument();
    
    expect(within(card).getByRole('progressbar')).toHaveAttribute('aria-valuenow', '50');
  });

  it('не изучен на 99 %: округление вверх не выдаёт галочку', async () => {
    
    mockCourses(99);

    
    await renderApp('/catalog');
    await screen.findByText(LEARNING_COURSE.title);

    
    expect(within(courseCard()).queryByText(STR.catalog.card.learned)).toBeNull();
    expect(within(courseCard()).getByRole('progressbar')).toHaveAttribute('aria-valuenow', '99');
  });

  it('называет ссылку курса его именем: одинаковые «Открыть курс» не различить', async () => {
    
    mockCourses(0);

    
    await renderApp('/catalog');
    await screen.findByText(LEARNING_COURSE.title);

    
    expect(
      screen.getByRole('link', { name: `${STR.catalog.card.open}: ${LEARNING_COURSE.title}` }),
    ).toBeInTheDocument();
  });

  it('помечает платный курс в списке: видно до клика', async () => {
    
    mockCourses(0, true);

    
    await renderApp('/catalog');
    await screen.findByText(LEARNING_COURSE.title);

    
    expect(within(courseCard()).getByText(STR.catalog.card.premium)).toBeInTheDocument();
  });

  it('незаконченный курс остаётся «Пройдено» со шкалой', async () => {
    
    mockCourses(50);

    
    await renderApp('/catalog');
    await screen.findByText(LEARNING_COURSE.title);

    
    const card = courseCard();
    expect(within(card).getByText(STR.catalog.card.trained)).toBeInTheDocument();
    expect(within(card).queryByText(STR.catalog.card.learned)).toBeNull();
    expect(within(card).getByRole('progressbar')).toHaveAttribute('aria-valuenow', '50');
    
    expect(within(card).getByText('2 / 4')).toBeInTheDocument();
    expect(within(card).getByText(new RegExp(STR.catalog.card.learnedLines))).toBeInTheDocument();
  });
});
