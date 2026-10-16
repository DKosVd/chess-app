import { screen } from '@testing-library/react';
import { STR } from '@/ui/strings';




export function reviewTaskCards(): HTMLElement[] {
  return screen.getAllByRole('link', { name: new RegExp(STR.review.openTask) });
}


export function reviewJournalCards(): HTMLElement[] {
  return [
    ...screen.queryAllByRole('link', { name: new RegExp(STR.review.openTask) }),
    ...screen.queryAllByRole('link', { name: new RegExp(STR.review.repeatDrill) }),
    ...screen.queryAllByRole('link', { name: new RegExp(STR.review.openAnalysis) }),
  ];
}


export function reviewRowOf(element: HTMLElement): HTMLElement {
  const row = element.closest('li');
  if (!row) throw new Error('Карточка списка не найдена');
  return row;
}
