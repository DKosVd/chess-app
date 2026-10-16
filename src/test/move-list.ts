import { waitFor, within } from '@testing-library/react';
import { expect } from 'vitest';


export async function expectEmptyMoveList(): Promise<HTMLElement> {
  return waitFor(() => {
    const panel = document.querySelector('[data-move-list]');
    expect(panel, 'панель ходов не появилась').not.toBeNull();

    const element = panel as HTMLElement;
    expect(within(element).queryAllByRole('listitem')).toHaveLength(0);
    return element;
  });
}


export async function expectNoMoveList(): Promise<void> {
  await waitFor(() => {
    expect(document.querySelector('[data-move-list]')).toBeNull();
  });
}
