import { screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { renderApp } from '@/test/render-app';
import { STR } from '@/ui/strings';
import { drillRunHref } from './constants';


vi.mock('@/features/engine/engine-client', () => ({
  isEngineSupported: () => false,
  analyzePosition: () => {
    throw new Error('Движок недоступен в тестовой среде');
  },
}));

describe('Дриллы: GUESS без движка', () => {
  it('объясняет, что нужен движок', async () => {
    
    await renderApp(drillRunHref('GUESS', 'single'));

    
    expect(await screen.findByText(STR.drills.guessUnsupported)).toBeInTheDocument();
  });
});
