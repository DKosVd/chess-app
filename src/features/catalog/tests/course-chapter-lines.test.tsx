import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import type { CourseVariation } from '@/api/catalog';
import { CourseChapterLines } from '@/features/catalog/components/course-chapter-lines';
import { STR } from '@/ui/strings';




const PIPED = {
  id: 'line-1',
  title: 'Вилка на короля и ферзя | 1. Nd6+ Nxe5',
  pgn: '[FEN "4k3/5q2/8/1N6/8/8/8/6K1 w - - 0 1"]\n\n1. Nd6+ {шах} Nxe5',
  fen: '4k3/5q2/8/1N6/8/8/8/6K1 w - - 0 1',
  sideToMove: null,
  text: 'Конь идёт на d6 с шахом.',
  video: null,
} as const satisfies CourseVariation;


const PLAIN = {
  id: 'line-2',
  title: 'Центральный размен',
  pgn: '[FEN "4k3/3n4/8/4p3/3P4/8/8/4K3 w - - 0 1"]\n\n1. dxe5 {пешка берёт} Nxe5',
  fen: '4k3/3n4/8/4p3/3P4/8/8/4K3 w - - 0 1',
  sideToMove: null,
  text: 'Бей на e5 — позиция ровная.',
  video: null,
} as const satisfies CourseVariation;

function renderLines() {
  render(
    <CourseChapterLines
      courseId="course-1"
      chapterId="chapter-1"
      variations={[PIPED, PLAIN]}
      progress={{}}
    />,
  );
}


function row(title: string): HTMLElement {
  const link = screen.getByRole('link', { name: new RegExp(title) });
  return link;
}

describe('Линии главы: название и подпись линии', () => {
  it('делит поле по черте: имя линии — заголовком, PGN-подпись — под ним', () => {
    
    renderLines();

    
    expect(
      within(row('Вилка на короля и ферзя')).getByText('Вилка на короля и ферзя'),
    ).toBeVisible();
    expect(within(row('Вилка на короля и ферзя')).getByText('1. Nd6+ Nxe5')).toBeVisible();
    expect(screen.queryByText(PIPED.title)).toBeNull();
  });

  it('без черты подписью идёт текст линии из pgn — без тегов и комментариев', () => {
    
    renderLines();

    
    const line = row('Центральный размен');
    expect(within(line).getByText('1. dxe5 Nxe5')).toBeVisible();
    expect(within(line).queryByText(PLAIN.text)).toBeNull();
  });

  it('строка целиком ведёт на линию, а статус показывает подходы', () => {
    
    render(
      <CourseChapterLines
        courseId="course-1"
        chapterId="chapter-1"
        variations={[PIPED, PLAIN]}
        progress={{
          'line-2': {
            variationId: 'line-2',
            status: 'SCHEDULED',
            trainedCount: 3,
            lastTrainedAt: null,
          },
        }}
      />,
    );

    
    expect(row('Центральный размен')).toHaveAttribute(
      'href',
      '/catalog/courses/course-1/chapters/chapter-1?line=line-2',
    );
    expect(within(row('Центральный размен')).getByText(/Тренирована/)).toBeInTheDocument();
    expect(within(row('Вилка на короля и ферзя')).queryByText(/Тренирована/)).toBeNull();
  });

  it('выученная линия помечена серверным признаком `learned`', () => {
    
    render(
      <CourseChapterLines
        courseId="course-1"
        chapterId="chapter-1"
        variations={[
          { ...PIPED, learned: true },
          { ...PLAIN, learned: false },
        ]}
        progress={{}}
      />,
    );

    
    
    expect(
      within(row('Вилка на короля и ферзя')).getByText(STR.catalog.card.learned),
    ).toBeVisible();
    expect(within(row('Центральный размен')).queryByText(STR.catalog.card.learned)).toBeNull();
  });
});
