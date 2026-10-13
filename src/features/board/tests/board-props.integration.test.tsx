import type { ComponentProps } from 'react';
import { act, fireEvent, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { AnalyzeOptions, EngineEval } from '@/features/engine/utils/engine-client';
import { renderApp } from '@/test/render-app';
import { waitForAnalysisPanel } from '@/test/analysis';
import { expandPositionPanel } from '@/test/analysis-panel';
import { STR } from '@/ui/strings';
import {
  DEFAULT_ANALYSIS_SETTINGS,
  useAnalysisSettingsStore,
} from '@/features/analysis/utils/analysis-settings';



const board = vi.hoisted(() => ({ props: [] as Record<string, unknown>[] }));

vi.mock('@/features/board/components/interactive-board', async (importOriginal) => {
  const actual =
    await importOriginal<typeof import('@/features/board/components/interactive-board')>();
  type BoardProps = ComponentProps<typeof actual.InteractiveBoard>;
  return {
    ...actual,
    InteractiveBoard: (props: BoardProps) => {
      board.props.push(props as unknown as Record<string, unknown>);
      return <actual.InteractiveBoard {...props} />;
    },
  };
});

const engine = vi.hoisted(() => ({
  analyzePosition: vi.fn(),
  isEngineSupported: vi.fn(() => true),
  
  engineThreads: vi.fn(() => 1),
  
  engineThreadChips: vi.fn(() => [1, 2, 4, 8]),
  
  subscribeEngineBuild: vi.fn(() => () => undefined),
  
  engineBuildSnapshot: vi.fn(() => 'lite-single'),
  
  selectEngineNet: vi.fn(),
  
  activeEngineBuild: vi.fn(() => ({
    id: 'lite-single',
    net: 'lite',
    url: '/engines/stockfish-19-lite-single.js',
    sizeMb: 1.7,
    threads: false,
  })),
}));

vi.mock('@/features/engine/utils/engine-client', () => ({
  analyzePosition: engine.analyzePosition,
  isEngineSupported: engine.isEngineSupported,
  engineThreads: engine.engineThreads,
  engineThreadChips: engine.engineThreadChips,
  subscribeEngineBuild: engine.subscribeEngineBuild,
  engineBuildSnapshot: engine.engineBuildSnapshot,
  selectEngineNet: engine.selectEngineNet,
  activeEngineBuild: engine.activeEngineBuild,
  EngineUnsupportedError: class EngineUnsupportedError extends Error {},
}));


const EVAL: EngineEval = {
  score: { kind: 'cp', value: 34 },
  depth: 18,
  pv: ['e2e4', 'e7e5'],
  lines: [{ multipv: 1, score: { kind: 'cp', value: 34 }, pv: ['e2e4', 'e7e5'] }],
  complete: true,
};


function changedKeys(
  before: Record<string, unknown>,
  after: Record<string, unknown>,
): readonly string[] {
  const keys = new Set([...Object.keys(before), ...Object.keys(after)]);
  return [...keys].filter((key) => !Object.is(before[key], after[key]));
}


function lastBoard(): Record<string, unknown> {
  const props = board.props.at(-1);
  if (!props) throw new Error('Доска не отрисована');
  return props;
}

function lastSearch(): AnalyzeOptions {
  const call = engine.analyzePosition.mock.calls.at(-1);
  if (!call) throw new Error('Поиск не запускался');
  return call[0] as AnalyzeOptions;
}

describe('Доска: стабильность пропсов', () => {
  beforeEach(() => {
    board.props.length = 0;
    engine.analyzePosition.mockReset();
    engine.isEngineSupported.mockReturnValue(true);
    useAnalysisSettingsStore.setState({ settings: DEFAULT_ANALYSIS_SETTINGS });
  });

  it('уточнение оценки движком не даёт доске новых ссылок', async () => {
    
    let resolve: (evaluation: EngineEval) => void = () => undefined;
    engine.analyzePosition.mockReturnValue({
      promise: new Promise<EngineEval>((next) => {
        resolve = next;
      }),
      cancel: vi.fn(),
    });
    await renderApp('/analysis');
    await waitForAnalysisPanel();
    fireEvent.click(screen.getByRole('switch', { name: STR.analysisEngine.title }));
    await waitFor(() => expect(engine.analyzePosition).toHaveBeenCalled());

    
    act(() => lastSearch().onProgress?.(EVAL));

    
    const mark = board.props.length;
    expect(lastBoard().arrows as unknown[]).toHaveLength(1);

    
    act(() => lastSearch().onProgress?.({ ...EVAL, depth: 22 }));

    
    expect(board.props.length).toBeGreaterThan(mark);

    
    const reference = board.props[mark - 1];
    for (const props of board.props.slice(mark)) {
      expect(changedKeys(reference!, props)).toEqual([]);
    }

    
    act(() => resolve({ ...EVAL, depth: 24 }));
  });

  it('набор FEN не трогает доску, пока позиция не применена', async () => {
    
    await renderApp('/analysis');
    expandPositionPanel();
    const input = await screen.findByLabelText(STR.analysisBoard.fieldFen);

    
    const mark = board.props.length;
    await userEvent.type(input, '8/8/8');

    
    expect(board.props.length).toBeGreaterThan(mark);
    const reference = board.props[mark - 1] ?? board.props[0];
    for (const props of board.props.slice(mark)) {
      expect(changedKeys(reference!, props)).toEqual([]);
    }
  });
});
