import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';
import { STR } from '@/ui/strings';
import {
  HASH_OPTIONS_MB,
  MOVETIME_OPTIONS_SECONDS,
  MULTIPV_OPTIONS,
  type AnalysisSettings,
} from './analysis-settings';




function Chip({
  label,
  name,
  active,
  onClick,
}: {
  label: string;
  
  name?: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      aria-label={name ?? label}
      onClick={onClick}
      className={cn(
        'rounded-md border px-2 py-1 font-mono text-[11px] tabular transition-colors',
        active
          ? 'border-primary bg-primary text-ink-on-primary'
          : 'border-border-strong bg-surface-3 text-ink-muted hover:text-ink',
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
      <p className="w-20 shrink-0 font-mono text-[10px] tracking-[0.08em] text-ink-faint uppercase">
        {name}
      </p>
      <div role="group" aria-label={name} className="flex flex-wrap gap-1">
        {children}
      </div>
    </div>
  );
}

export function EngineSettings({
  settings,
  onChange,
}: {
  settings: AnalysisSettings;
  onChange: (patch: Partial<AnalysisSettings>) => void;
}) {
  return (
    <div className="flex flex-col gap-2">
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

      
      <p
        className="border-t border-border pt-2 font-mono text-[10px] text-ink-faint"
        title={STR.analysisEngine.engineHint}
      >
        {STR.analysisEngine.engineBuild}
      </p>
    </div>
  );
}
