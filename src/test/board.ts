import { fireEvent, waitFor } from '@testing-library/react';
import { expect } from 'vitest';




export function clickSquare(square: string): void {
  const element = document.querySelector(`[data-square="${square}"]`);
  if (!element) throw new Error(`Клетка ${square} не найдена на доске`);
  fireEvent.click(element);
}


export function playMove(from: string, to: string): void {
  clickSquare(from);
  clickSquare(to);
}


export async function playMoveAndWait(from: string, to: string): Promise<void> {
  playMove(from, to);
  await waitFor(() => expect(hasPiece(from)).toBe(false));
}


export function hasPiece(square: string): boolean {
  return document.querySelector(`[data-square="${square}"] [data-piece]`) !== null;
}


export function pieceCount(): number {
  return document.querySelectorAll('[data-square] [data-piece]').length;
}


export function boardActions(): HTMLElement {
  const row = document.querySelector('[data-board-actions]');
  if (!(row instanceof HTMLElement)) throw new Error('Ряд действий доски не найден');
  return row;
}
