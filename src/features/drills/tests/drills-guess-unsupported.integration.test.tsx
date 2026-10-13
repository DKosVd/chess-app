import { screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { renderApp } from '@/test/render-app';
import { STR } from '@/ui/strings';
import { drillRunHref } from '@/features/drills/constants';


vi.mock('@/features/engine/utils/engine-client', () => ({
  isEngineSupported: () => false,
  engineThreads: () => 1,
  engineThreadChips: () => [1, 2, 4, 8],
  subscribeEngineBuild: () => () => undefined,
  engineBuildSnapshot: () => 'lite-single',
  activeEngineBuild: () => ({
    id: 'lite-single',
    net: 'lite',
    url: '/engines/stockfish-19-lite-single.js',
    sizeMb: 1.7,
    threads: false,
  }),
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
