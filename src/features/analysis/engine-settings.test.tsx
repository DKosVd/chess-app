import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { ENGINE_BUILDS, type EngineBuild } from '@/features/engine/constants';
import { STR } from '@/ui/strings';
import { DEFAULT_ANALYSIS_SETTINGS, type AnalysisSettings } from './analysis-settings';
import { EngineSettings } from './engine-settings';
import type { EngineThreads } from './use-analysis-engine';




function build(id: 'lite-single' | 'lite-multi' | 'full-single'): EngineBuild {
  return ENGINE_BUILDS.get(id)!;
}


const THREADS: EngineThreads = { chips: [1, 2, 4, 8], value: 4, available: true };


function threadsGroup(): HTMLElement {
  return screen.getByRole('group', { name: STR.analysisEngine.threads });
}

function renderSettings(
  overrides: { threads?: EngineThreads; build?: EngineBuild; settings?: AnalysisSettings } = {},
) {
  const onChange = vi.fn();
  render(
    <EngineSettings
      settings={overrides.settings ?? DEFAULT_ANALYSIS_SETTINGS}
      threads={overrides.threads ?? THREADS}
      build={overrides.build ?? build('lite-multi')}
      onChange={onChange}
    />,
  );
  return { onChange };
}


function threadChip(count: number): HTMLElement {
  return within(threadsGroup()).getByRole('button', {
    name: `${STR.analysisEngine.threads}: ${count}`,
  });
}

describe('Настройки движка: потоки', () => {
  it('показывает чипы по железу и отмечает фактическое число потоков', () => {
    
    renderSettings();

    
    const chips = within(threadsGroup()).getAllByRole('button');
    expect(chips.map((chip) => chip.textContent)).toEqual(['1', '2', '4', '8']);
    expect(threadChip(4)).toHaveAttribute('aria-pressed', 'true');
    expect(threadChip(8)).toHaveAttribute('aria-pressed', 'false');
    
    expect(screen.getByTitle(STR.analysisEngine.threadsHint)).toBeInTheDocument();
  });

  it('выбор чипа пишет настройку', async () => {
    
    const user = userEvent.setup();
    const { onChange } = renderSettings();

    
    await user.click(threadChip(2));

    
    expect(onChange).toHaveBeenCalledWith({ threads: 2 });
  });

  it('без изоляции страницы чипы видны, но выключены — и объяснено почему', async () => {
    
    const user = userEvent.setup();
    const { onChange } = renderSettings({
      threads: { ...THREADS, value: 1, available: false },
      build: build('lite-single'),
    });

    
    for (const chip of within(threadsGroup()).getAllByRole('button')) {
      expect(chip).toBeDisabled();
    }
    expect(threadChip(1)).toHaveAttribute('aria-pressed', 'true');

    
    
    expect(screen.getByText(STR.analysisEngine.threadsUnavailable)).toBeInTheDocument();

    
    await user.click(threadChip(8));

    
    expect(onChange).not.toHaveBeenCalled();
  });

  it('при доступных потоках объяснения про недоступность нет', () => {
    
    renderSettings();

    
    expect(screen.queryByText(STR.analysisEngine.threadsUnavailable)).toBeNull();
  });
});

describe('Настройки движка: строка сборки', () => {
  it('показывает, какой сборкой считаем, с размером и пояснением', () => {
    
    renderSettings({ build: build('lite-multi') });

    
    expect(screen.getByText(`${STR.analysisEngine.engineNameLite} · 1.6 МБ`)).toHaveAttribute(
      'title',
      STR.analysisEngine.engineHint,
    );
    expect(screen.queryByRole('group', { name: STR.analysisEngine.engineNameLite })).toBeNull();
  });

  it('сборка называется по своей сети, а не по константе текста', () => {
    
    renderSettings({ build: build('full-single') });

    
    expect(screen.getByText(`${STR.analysisEngine.engineNameFull} · 94.5 МБ`)).toBeInTheDocument();
  });
});
