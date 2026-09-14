import { screen } from '@testing-library/react';




export function currentMove(): string | null {
  const element = document.querySelector('button[aria-current="step"]');
  return element?.textContent?.trim() ?? null;
}


export function moveNames(): string[] {
  return screen
    .queryAllByRole('button')
    .map((button) => button.textContent?.trim() ?? '')
    .filter((name) => /^[a-hKQRBNO][a-h1-8x=+#-]{1,6}$/.test(name));
}


export function moveButton(san: string): HTMLElement {
  return screen.getByRole('button', { name: san });
}


export function variationCount(): number {
  return screen.queryAllByText('(').length;
}
