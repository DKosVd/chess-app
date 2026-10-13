import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { ENGINE_BUILDS, type EngineBuild, type EngineNet } from '@/features/engine/constants';
import { STR } from '@/ui/strings';
import {
  DEFAULT_ANALYSIS_SETTINGS,
  type AnalysisSettings,
} from '@/features/analysis/utils/analysis-settings';
import { EngineSettings } from '@/features/analysis/components/engine-settings';
import type { EngineThreads } from '@/features/analysis/hooks/use-analysis-engine';




function build(id: 'lite-single' | 'lite-multi' | 'full-single'): EngineBuild {
  return ENGINE_BUILDS.get(id)!;
}


const THREADS: EngineThreads = { chips: [1, 2, 4, 8], value: 4, available: true };


function threadsGroup(): HTMLElement {
  return screen.getByRole('group', { name: STR.analysisEngine.threads });
}

function renderSettings(
  overrides: {
    threads?: EngineThreads;
    build?: EngineBuild;
    settings?: AnalysisSettings;
    engineNet?: EngineNet;
  } = {},
) {
  const shownBuild = overrides.build ?? build('lite-multi');
  const onChange = vi.fn();
  const onSelectNet = vi.fn();
  render(
    <EngineSettings
      settings={overrides.settings ?? DEFAULT_ANALYSIS_SETTINGS}
      threads={overrides.threads ?? THREADS}
      build={shownBuild}
      engineNet={overrides.engineNet ?? shownBuild.net}
      onSelectNet={onSelectNet}
      onChange={onChange}
    />,
  );
  return { onChange, onSelectNet };
}


function engineGroup(): HTMLElement {
  return screen.getByRole('group', { name: STR.analysisEngine.engine });
}

describe('Настройки движка: выбор движка', () => {
  it('показывает обе сети и отмечает выбранную', () => {
    
    renderSettings({ engineNet: 'lite' });

    
    const chips = within(engineGroup()).getAllByRole('button');
    expect(chips.map((chip) => chip.textContent)).toEqual([
      STR.analysisEngine.engineLite,
      STR.analysisEngine.engineFull,
    ]);
    expect(chips[0]).toHaveAttribute('aria-pressed', 'true');
    expect(chips[1]).toHaveAttribute('aria-pressed', 'false');
  });

  it('выбор полной сборки доходит до хранилища', async () => {
    
    const user = userEvent.setup();
    const { onSelectNet } = renderSettings({ engineNet: 'lite' });

    
    await user.click(
      within(engineGroup()).getByRole('button', {
        name: `${STR.analysisEngine.engine}: ${STR.analysisEngine.engineFull}`,
      }),
    );

    
    expect(onSelectNet).toHaveBeenCalledWith('full');
  });

  it('полная сборка предупреждает о размере до загрузки', () => {
    
    renderSettings({ engineNet: 'full' });

    
    expect(screen.getByText(STR.analysisEngine.engineFullWarning)).toBeInTheDocument();
  });

  it('подмена сборки видна: выбрана полная, а считаем на lite', () => {
    
    renderSettings({ engineNet: 'full', build: build('lite-single') });

    
    expect(screen.getByText(STR.analysisEngine.engineSwitched)).toBeInTheDocument();
    expect(within(engineGroup()).getAllByRole('button')[1]).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByText(`${STR.analysisEngine.engineNameLite} · 1.7 МБ`)).toBeInTheDocument();
  });

  it('когда выбор и факт совпадают, о подмене не говорим', () => {
    
    renderSettings({ engineNet: 'lite', build: build('lite-multi') });

    
    expect(screen.queryByText(STR.analysisEngine.engineSwitched)).toBeNull();
  });
});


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


function arrowsGroup(): HTMLElement {
  return screen.getByRole('group', { name: STR.analysisEngine.arrows });
}

describe('Настройки движка: стрелки', () => {
  it('по умолчанию стрелки включены', () => {
    
    renderSettings();

    
    const chips = within(arrowsGroup()).getAllByRole('button');
    expect(chips.map((chip) => chip.textContent)).toEqual([
      STR.analysisEngine.arrowsOn,
      STR.analysisEngine.arrowsOff,
    ]);
    expect(chips[0]).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByTitle(STR.analysisEngine.arrowsHint)).toBeInTheDocument();
  });

  it('выключение стрелок пишется в настройки', async () => {
    
    const user = userEvent.setup();
    const { onChange } = renderSettings();

    
    await user.click(
      within(arrowsGroup()).getByRole('button', {
        name: `${STR.analysisEngine.arrows}: ${STR.analysisEngine.arrowsOff}`,
      }),
    );

    
    expect(onChange).toHaveBeenCalledWith({ showArrows: false });
  });

  it('выключенные стрелки видно по активному чипу', () => {
    
    renderSettings({ settings: { ...DEFAULT_ANALYSIS_SETTINGS, showArrows: false } });

    
    const chips = within(arrowsGroup()).getAllByRole('button');
    expect(chips[0]).toHaveAttribute('aria-pressed', 'false');
    expect(chips[1]).toHaveAttribute('aria-pressed', 'true');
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
