import { Settings2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/cn';
import { STR } from '@/ui/strings';
import { EngineLines } from './engine-lines';
import { EngineSettings } from './engine-settings';
import type { AnalysisEngine } from './use-analysis-engine';


export function EnginePanel({
  engine,
  fen,
  turn,
  onPlayLine,
}: {
  engine: AnalysisEngine;
  fen: string;
  turn: 'w' | 'b';
  onPlayLine: (uci: string) => void;
}) {
  const { status, evaluation, settings, settingsOpen } = engine;
  const isBroken = status === 'unsupported' || status === 'error';

  return (
    <section className="flex flex-col gap-3 rounded-lg border border-border bg-surface p-4 shadow-card">
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={engine.toggleEngine}
          aria-pressed={settings.enabled}
          title={STR.analysisEngine.toggleHint}
          className={cn(
            'flex items-center gap-2 rounded-md border px-2.5 py-1.5 text-sm font-medium transition-colors',
            settings.enabled
              ? 'border-primary bg-primary text-ink-on-primary'
              : 'border-border-strong bg-surface-2 text-ink-muted hover:text-ink',
          )}
        >
          {STR.analysisEngine.title}
          <span className="font-mono text-[10px] uppercase">
            {settings.enabled ? STR.analysisEngine.on : STR.analysisEngine.off}
          </span>
        </button>

        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8"
          aria-label={STR.analysisEngine.settings}
          aria-expanded={settingsOpen}
          onClick={engine.toggleSettings}
        >
          <Settings2 aria-hidden />
        </Button>
      </div>

      {settingsOpen ? <EngineSettings settings={settings} onChange={engine.setSettings} /> : null}

      {settings.enabled ? (
        <div className="flex flex-col gap-2">
          <p className="font-mono text-[10px] tracking-[0.08em] text-ink-faint uppercase">
            {status === 'searching'
              ? STR.analysisEngine.statusSearching
              : status === 'ready'
                ? STR.analysisEngine.statusReady
                : ''}
            {evaluation ? ` · ${STR.analysisEngine.depthShort} ${evaluation.depth}` : ''}
          </p>

          {status === 'unsupported' ? (
            <p className="text-xs text-ink-muted">{STR.analysis.unsupported}</p>
          ) : null}
          {status === 'error' ? (
            <p role="alert" className="text-xs text-danger">
              {STR.analysis.error}
            </p>
          ) : null}

          {!isBroken ? (
            <EngineLines
              fen={fen}
              turn={turn}
              lines={evaluation?.lines ?? []}
              onPlay={onPlayLine}
            />
          ) : null}
        </div>
      ) : null}
    </section>
  );
}
