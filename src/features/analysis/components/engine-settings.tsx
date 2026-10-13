import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';
import type { EngineBuild, EngineNet } from '@/features/engine/constants';
import { STR } from '@/ui/strings';
import {
  HASH_OPTIONS_MB,
  MOVETIME_OPTIONS_SECONDS,
  MULTIPV_OPTIONS,
  type AnalysisSettings,
} from '@/features/analysis/utils/analysis-settings';
import type { EngineThreads } from '@/features/analysis/hooks/use-analysis-engine';




function Chip({
  label,
  name,
  active,
  disabled = false,
  onClick,
}: {
  label: string;
  
  name?: string;
  active: boolean;
  
  disabled?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      aria-label={name ?? label}
      disabled={disabled}
      onClick={onClick}
      className={cn(
        'rounded-md border px-2 py-1 font-mono text-[11px] figure transition-colors',
        
        
        
        
        disabled
          ? active
            ? 'border-border-strong bg-surface-3 text-ink-2'
            : 'border-border bg-surface-2 text-ink-3 disabled:cursor-not-allowed'
          : active
            ? 'border-accent bg-accent text-accent-ink'
            : 'border-border-strong bg-surface-3 text-ink-2 hover:text-ink',
      )}
    >
      {label}
    </button>
  );
}


function SettingRow({
  label,
  unit,
  hint,
  children,
}: {
  label: string;
  unit?: string;
  hint: string;
  children: ReactNode;
}) {
  const name = unit ? `${label}, ${unit}` : label;

  return (
    <div className="flex items-center gap-2" title={hint}>
      <p className="w-20 shrink-0 text-[11px] font-medium text-ink-3">{name}</p>
      <div role="group" aria-label={name} className="flex flex-wrap gap-1">
        {children}
      </div>
    </div>
  );
}

export function EngineSettings({
  settings,
  threads,
  build,
  engineNet,
  onSelectNet,
  onChange,
}: {
  settings: AnalysisSettings;
  
  threads: EngineThreads;
  
  build: EngineBuild;
  
  engineNet: EngineNet;
  
  onSelectNet: (net: EngineNet) => void;
  onChange: (patch: Partial<AnalysisSettings>) => void;
}) {
  const buildName =
    build.net === 'lite' ? STR.analysisEngine.engineNameLite : STR.analysisEngine.engineNameFull;

  return (
    <div className="flex flex-col gap-2">
      <SettingRow label={STR.analysisEngine.engine} hint={STR.analysisEngine.engineChoiceHint}>
        <Chip
          label={STR.analysisEngine.engineLite}
          name={`${STR.analysisEngine.engine}: ${STR.analysisEngine.engineLite}`}
          active={engineNet === 'lite'}
          onClick={() => onSelectNet('lite')}
        />
        <Chip
          label={STR.analysisEngine.engineFull}
          name={`${STR.analysisEngine.engine}: ${STR.analysisEngine.engineFull}`}
          active={engineNet === 'full'}
          onClick={() => onSelectNet('full')}
        />
      </SettingRow>

      
      {engineNet === 'full' ? (
        <p className="text-[11px] text-ink-2">{STR.analysisEngine.engineFullWarning}</p>
      ) : null}

      
      {engineNet === build.net ? null : (
        <p className="text-[11px] text-ink-2">{STR.analysisEngine.engineSwitched}</p>
      )}
      <SettingRow
        label={STR.analysisEngine.searchTime}
        unit={STR.analysisEngine.seconds}
        hint={STR.analysisEngine.searchTimeHint}
      >
        {MOVETIME_OPTIONS_SECONDS.map((seconds) => (
          <Chip
            key={seconds}
            label={String(seconds)}
            name={`${seconds} ${STR.analysisEngine.seconds}`}
            active={Math.round(settings.movetimeMs / 1000) === seconds}
            onClick={() => onChange({ movetimeMs: seconds * 1000 })}
          />
        ))}
      </SettingRow>

      <SettingRow label={STR.analysisEngine.multiPv} hint={STR.analysisEngine.multiPvHint}>
        {MULTIPV_OPTIONS.map((count) => (
          <Chip
            key={count}
            label={String(count)}
            
            name={`${STR.analysisEngine.multiPv}: ${count}`}
            active={settings.multiPv === count}
            onClick={() => onChange({ multiPv: count })}
          />
        ))}
      </SettingRow>

      <SettingRow
        label={STR.analysisEngine.hash}
        unit={STR.analysisEngine.mb}
        hint={STR.analysisEngine.hashHint}
      >
        {HASH_OPTIONS_MB.map((mb) => (
          <Chip
            key={mb}
            label={String(mb)}
            name={`${mb} ${STR.analysisEngine.mb}`}
            active={settings.hashMb === mb}
            onClick={() => onChange({ hashMb: mb })}
          />
        ))}
      </SettingRow>

      <SettingRow label={STR.analysisEngine.arrows} hint={STR.analysisEngine.arrowsHint}>
        <Chip
          label={STR.analysisEngine.arrowsOn}
          name={`${STR.analysisEngine.arrows}: ${STR.analysisEngine.arrowsOn}`}
          active={settings.showArrows}
          onClick={() => onChange({ showArrows: true })}
        />
        <Chip
          label={STR.analysisEngine.arrowsOff}
          name={`${STR.analysisEngine.arrows}: ${STR.analysisEngine.arrowsOff}`}
          active={!settings.showArrows}
          onClick={() => onChange({ showArrows: false })}
        />
      </SettingRow>

      <SettingRow
        label={STR.analysisEngine.threads}
        hint={
          threads.available ? STR.analysisEngine.threadsHint : STR.analysisEngine.threadsUnavailable
        }
      >
        {threads.chips.map((count) => (
          <Chip
            key={count}
            label={String(count)}
            name={`${STR.analysisEngine.threads}: ${count}`}
            active={threads.value === count}
            disabled={!threads.available}
            onClick={() => onChange({ threads: count })}
          />
        ))}
      </SettingRow>

      
      {threads.available ? null : (
        <p className="text-[11px] text-ink-2">{STR.analysisEngine.threadsUnavailable}</p>
      )}

      
      <p
        className="figure border-t border-border pt-2 text-[11px] text-ink-3"
        title={STR.analysisEngine.engineHint}
      >
        {`${buildName} · ${build.sizeMb} ${STR.analysisEngine.mb}`}
      </p>
    </div>
  );
}
