import { fireEvent, screen } from '@testing-library/react';
import { STR } from '@/ui/strings';


export function expandPositionPanel(): void {
  const toggle = screen.getByRole('button', { name: STR.analysisBoard.positionTitle });
  if (toggle.getAttribute('aria-expanded') === 'false') fireEvent.click(toggle);
}
