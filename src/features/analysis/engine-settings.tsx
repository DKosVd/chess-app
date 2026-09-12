import { cn } from '@/lib/cn';
import { STR } from '@/ui/strings';
import {
  HASH_OPTIONS_MB,
  MOVETIME_OPTIONS_SECONDS,
  MULTIPV_OPTIONS,
  type AnalysisSettings,
} from './analysis-settings';




function Chips({
  label,
  hint,
  options,
  value,
  format,
  onChange,
}: {
  label: string;
  hint: string;
  options: readonly number[];
  value: number;
  format: (value: number) => string;
  onChange: (value: number) => void;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <p className="text-sm text-ink">{label}</p>
      <div role="group" aria-label={label} className="flex flex-wrap gap-1.5">
        {options.map((option) => (
          <button
            key={option}
            type="button"
            aria-pressed={option === value}
            onClick={() => onChange(option)}
            className={cn(
              'rounded-md border px-2.5 py-1 font-mono text-xs tabular transition-colors',
              option === value
                ? 'border-primary bg-primary text-ink-on-primary'
                : 'border-border-strong bg-surface-2 text-ink-muted hover:text-ink',
            )}
          >
            {format(option)}
          </button>
        ))}
      </div>
      <p className="text-xs text-ink-faint">{hint}</p>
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
    <div className="flex flex-col gap-4 border-t border-border pt-3">
      
      <div className="flex flex-col gap-1.5">
        <p className="text-sm text-ink">{STR.analysisEngine.engine}</p>
        <div className="flex items-center gap-2">
          <select
            aria-label={STR.analysisEngine.engine}
            disabled
            className="h-8 min-w-0 flex-1 rounded-md border border-border-strong bg-surface-2 px-2 text-xs text-ink-muted"
          >
            <option>{STR.analysisEngine.engineName}</option>
          </select>
          <span className="font-mono text-[10px] text-ink-faint">
            {STR.analysisEngine.engineSize}
          </span>
        </div>
        <p className="text-xs text-ink-faint">{STR.analysisEngine.engineHint}</p>
      </div>

      <Chips
        label={STR.analysisEngine.searchTime}
        hint={STR.analysisEngine.searchTimeHint}
        options={MOVETIME_OPTIONS_SECONDS}
        value={Math.round(settings.movetimeMs / 1000)}
        format={(seconds) => `${seconds} ${STR.analysisEngine.seconds}`}
        onChange={(seconds) => onChange({ movetimeMs: seconds * 1000 })}
      />

      <Chips
        label={STR.analysisEngine.multiPv}
        hint={STR.analysisEngine.multiPvHint}
        options={MULTIPV_OPTIONS}
        value={settings.multiPv}
        format={(count) => String(count)}
        onChange={(multiPv) => onChange({ multiPv })}
      />

      <Chips
        label={STR.analysisEngine.hash}
        hint={STR.analysisEngine.hashHint}
        options={HASH_OPTIONS_MB}
        value={settings.hashMb}
        format={(mb) => `${mb} ${STR.analysisEngine.mb}`}
        onChange={(hashMb) => onChange({ hashMb })}
      />

      
      <div className="flex flex-col gap-1.5">
        <p className="text-sm text-ink-muted">{STR.analysisEngine.threads}</p>
        <p className="rounded-md border border-dashed border-border-strong px-2.5 py-1 text-xs text-ink-faint">
          {STR.analysisEngine.threadsUnavailable}
        </p>
        <p className="text-xs text-ink-faint">{STR.analysisEngine.threadsHint}</p>
      </div>
    </div>
  );
}
