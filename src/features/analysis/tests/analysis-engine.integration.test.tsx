import { act, fireEvent, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type {
  AnalyzeOptions,
  EngineEval,
  EngineHandle,
} from '@/features/engine/utils/engine-client';
import { evalBarLabel } from '@/features/engine/utils/score-label';
import { whiteWinPercent } from '@/lib/eval-score';
import { waitForAnalysisPanel } from '@/test/analysis';
import { renderApp } from '@/test/render-app';
import { expectEmptyMoveList } from '@/test/move-list';
import { STR } from '@/ui/strings';
import {
  ANALYSIS_SETTINGS_KEY,
  DEFAULT_ANALYSIS_SETTINGS,
  useAnalysisSettingsStore,
} from '@/features/analysis/utils/analysis-settings';
import { ANALYSIS_START_FEN } from '@/features/analysis/constants';
import { cachedEvaluation, fenKey } from '@/features/analysis/utils/eval-cache';
import { analysisPolicy } from '@/features/engine/utils/policy';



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


function manualSearch() {
  let resolve: (evaluation: EngineEval) => void = () => undefined;
  const promise = new Promise<EngineEval>((next) => {
    resolve = next;
  });
  
  const cancel = vi.fn(() => resolve({ ...EVAL, complete: false }));
  return { handle: { promise, cancel }, resolve };
}


function lastSearch(): AnalyzeOptions {
  const call = engine.analyzePosition.mock.calls.at(-1);
  if (!call) throw new Error('Поиск не запускался');
  return call[0] as AnalyzeOptions;
}


function engineToggle(): HTMLElement {
  return screen.getByRole('switch', { name: STR.analysisEngine.title });
}


async function openAnalysis() {
  await renderApp('/analysis');
  await waitForAnalysisPanel();
}


async function switchEngineOn(search: { handle: EngineHandle }) {
  engine.analyzePosition.mockReturnValue(search.handle);
  await openAnalysis();
  fireEvent.click(engineToggle());
  await waitFor(() => expect(engine.analyzePosition).toHaveBeenCalled());
}

describe('Анализ: движок', () => {
  beforeEach(() => {
    engine.analyzePosition.mockReset();
    engine.isEngineSupported.mockReturnValue(true);
    engine.engineThreads.mockReturnValue(1);
    
    useAnalysisSettingsStore.setState({ settings: DEFAULT_ANALYSIS_SETTINGS });
  });

  it('потоки в поиск уходят такие, какие разрешила сборка', async () => {
    
    engine.engineThreads.mockReturnValue(4);
    const search = manualSearch();

    
    await switchEngineOn(search);

    
    expect(lastSearch().threads).toBe(4);
  });

  it('выключенный движок — тихая строка в шапке ходов, включить можно тем же тумблером', async () => {
    
    await openAnalysis();

    
    
    expect(engineToggle()).toHaveAttribute('aria-checked', 'false');

    
    
    
    const panel = document.querySelector('[data-move-list]');
    expect(panel).not.toBeNull();
    expect(panel).toContainElement(engineToggle());
    await expectEmptyMoveList();
    expect(screen.queryByText(STR.analysisBoard.movesTitle)).toBeNull();

    
    
    const search = manualSearch();
    engine.analyzePosition.mockReturnValue(search.handle);
    fireEvent.click(engineToggle());

    
    await waitFor(() => expect(engine.analyzePosition).toHaveBeenCalled());
    expect(engineToggle()).toHaveAttribute('aria-checked', 'true');
  });

  it('выключенный движок не ищет, включённый считает показанную позицию', async () => {
    
    const search = manualSearch();
    engine.analyzePosition.mockReturnValue(search.handle);

    
    await openAnalysis();

    
    expect(engine.analyzePosition).not.toHaveBeenCalled();
    expect(engineToggle()).toHaveAttribute('aria-checked', 'false');

    
    fireEvent.click(engineToggle());

    
    await waitFor(() => expect(engine.analyzePosition).toHaveBeenCalledTimes(1));
    expect(engineToggle()).toHaveAttribute('aria-checked', 'true');
    expect(fenKey(lastSearch().fen)).toBe(fenKey(ANALYSIS_START_FEN));
    expect(lastSearch().limit).toEqual({ movetime: DEFAULT_ANALYSIS_SETTINGS.movetimeMs });
    expect(lastSearch().multiPv).toBe(DEFAULT_ANALYSIS_SETTINGS.multiPv);
    expect(lastSearch().options).toEqual({ Hash: DEFAULT_ANALYSIS_SETTINGS.hashMb });
    expect(screen.getByText(STR.analysisEngine.statusSearching)).toBeInTheDocument();
    expect(screen.getByText(STR.analysisEngine.linesWaiting)).toBeInTheDocument();

    
    act(() => lastSearch().onProgress?.(EVAL));

    
    expect(await screen.findByText('e4 e5')).toBeInTheDocument();
    const barLabel = evalBarLabel(EVAL.score, 'w');

    
    
    
    
    const share = whiteWinPercent(34) / 100;
    const [bar] = screen.getAllByRole('img', { name: barLabel });
    const fill = bar.firstElementChild as HTMLElement;
    expect(fill).toHaveClass('eval-bar-fill');
    expect(bar.style.getPropertyValue('--eval-percent')).toBe(String(share));
    const inlineSize = [bar, fill].map(
      (element) => `${element.style.width}${element.style.height}${element.style.transform}`,
    );
    expect(inlineSize).toEqual(['', '']);

    
    await act(async () => search.resolve(EVAL));

    
    expect(await screen.findByText(new RegExp(STR.analysisEngine.statusReady))).toBeInTheDocument();
    expect(cachedEvaluation(ANALYSIS_START_FEN, analysisPolicy(DEFAULT_ANALYSIS_SETTINGS))).toEqual(
      EVAL,
    );

    
    fireEvent.click(engineToggle());

    
    expect(search.handle.cancel).toHaveBeenCalled();
    expect(engine.analyzePosition).toHaveBeenCalledTimes(1);
    expect(screen.queryByText(STR.analysisEngine.statusSearching)).not.toBeInTheDocument();
  });

  it('«Стоп» морозит неполную оценку и не пишет её в кэш', async () => {
    
    const search = manualSearch();
    await switchEngineOn(search);

    
    fireEvent.click(screen.getByRole('button', { name: STR.analysisEngine.stop }));

    
    expect(search.handle.cancel).toHaveBeenCalled();
    expect(await screen.findByText(STR.analysisEngine.incompleteHint)).toBeInTheDocument();
    expect(
      cachedEvaluation(ANALYSIS_START_FEN, analysisPolicy(DEFAULT_ANALYSIS_SETTINGS)),
    ).toBeNull();

    
    fireEvent.click(screen.getByRole('button', { name: STR.analysisEngine.searchAgain }));

    
    await waitFor(() => expect(engine.analyzePosition).toHaveBeenCalledTimes(2));
  });

  it('сбой движка повторяем один раз, дальше — ошибка с «Повторить»', async () => {
    
    engine.analyzePosition.mockImplementation(() => ({
      promise: Promise.reject(new Error('worker умер')),
      cancel: vi.fn(),
    }));
    await openAnalysis();

    
    fireEvent.click(engineToggle());

    
    await waitFor(() => expect(engine.analyzePosition).toHaveBeenCalledTimes(2));
    expect(await screen.findByRole('alert')).toHaveTextContent(STR.analysis.error);

    
    fireEvent.click(screen.getByRole('button', { name: STR.analysisEngine.retry }));

    
    await waitFor(() => expect(engine.analyzePosition).toHaveBeenCalledTimes(3));
  });

  it('без Web Worker движок честно говорит, что не поддерживается', async () => {
    
    engine.isEngineSupported.mockReturnValue(false);
    await openAnalysis();

    
    fireEvent.click(engineToggle());

    
    expect(engine.analyzePosition).not.toHaveBeenCalled();
    expect(screen.getByText(STR.analysis.unsupported)).toBeInTheDocument();
    expect(screen.queryByText(STR.analysisEngine.linesWaiting)).not.toBeInTheDocument();
  });

  it('потоки: чипы приходят от железа, а сборка без pthreads их не даёт', async () => {
    
    const search = manualSearch();
    await switchEngineOn(search);

    
    const user = userEvent.setup();
    await user.click(screen.getByRole('button', { name: STR.analysisEngine.settings }));
    await screen.findByRole('dialog', { name: STR.analysisEngine.settings });

    
    const chips = within(
      screen.getByRole('group', { name: STR.analysisEngine.threads }),
    ).getAllByRole('button');
    expect(chips.map((chip) => chip.textContent)).toEqual(['1', '2', '4', '8']);
    for (const chip of chips) expect(chip).toBeDisabled();

    
    expect(screen.getByText(STR.analysisEngine.threadsUnavailable)).toBeInTheDocument();

    
    expect(screen.getByText(`${STR.analysisEngine.engineNameLite} · 1.7 МБ`)).toBeInTheDocument();

    
    await user.click(screen.getByRole('button', { name: `5 ${STR.analysisEngine.seconds}` }));

    
    await waitFor(() => expect(lastSearch().limit).toEqual({ movetime: 5000 }));
    expect(lastSearch().threads).toBe(1);
  });

  it('настройки движка сохраняются в браузере и уходят в новый поиск', async () => {
    
    const search = manualSearch();
    await switchEngineOn(search);

    
    const user = userEvent.setup();
    await user.click(screen.getByRole('button', { name: STR.analysisEngine.settings }));
    await screen.findByRole('dialog', { name: STR.analysisEngine.settings });
    await user.click(screen.getByRole('button', { name: `5 ${STR.analysisEngine.seconds}` }));
    await user.click(screen.getByRole('button', { name: `${STR.analysisEngine.multiPv}: 3` }));
    await user.click(screen.getByRole('button', { name: `64 ${STR.analysisEngine.mb}` }));

    
    await waitFor(() => expect(lastSearch().limit).toEqual({ movetime: 5000 }));
    expect(lastSearch().multiPv).toBe(3);
    expect(lastSearch().options).toEqual({ Hash: 64 });

    
    const stored = JSON.parse(localStorage.getItem(ANALYSIS_SETTINGS_KEY) ?? '{}') as {
      state?: { settings?: unknown };
    };
    expect(stored.state?.settings).toMatchObject({
      enabled: true,
      movetimeMs: 5000,
      multiPv: 3,
      hashMb: 64,
    });
  });

  it('мусор в localStorage до движка не доходит', async () => {
    
    localStorage.setItem(
      ANALYSIS_SETTINGS_KEY,
      JSON.stringify({ state: { settings: { movetimeMs: 999_999, multiPv: '3' } }, version: 0 }),
    );

    
    vi.resetModules();
    const fresh = await import('@/features/analysis/utils/analysis-settings');

    
    expect(fresh.useAnalysisSettingsStore.getState().settings).toEqual(DEFAULT_ANALYSIS_SETTINGS);
  });
});
