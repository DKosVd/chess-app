import { Cpu, RotateCcw, Settings2, Square, type LucideIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Switch } from '@/components/ui/switch';
import { cn } from '@/lib/cn';
import { STR } from '@/ui/strings';
import { EngineLines } from './engine-lines';
import { EngineSettings } from './engine-settings';
import type { AnalysisEngine, AnalysisEngineStatus } from './use-analysis-engine';


function statusText(status: AnalysisEngineStatus): string {
  if (status === 'searching') return STR.analysisEngine.statusSearching;
  if (status === 'ready') return STR.analysisEngine.statusReady;
  if (status === 'stopped') return STR.analysisEngine.statusStopped;
  return '';
}


function IconAction({
  label,
  icon: Icon,
  filled = false,
  onClick,
}: {
  label: string;
  icon: LucideIcon;
  
  filled?: boolean;
  onClick: () => void;
}) {
  return (
    <Button
      variant="ghost"
      size="icon"
      className="size-7"
      aria-label={label}
      title={label}
      onClick={onClick}
    >
      <Icon aria-hidden className={cn('size-3.5', filled && 'fill-current')} />
    </Button>
  );
}


function SearchAction({
  status,
  onStop,
  onAgain,
}: {
  status: AnalysisEngineStatus;
  onStop: () => void;
  onAgain: () => void;
}) {
  if (status === 'searching') {
    return <IconAction label={STR.analysisEngine.stop} icon={Square} filled onClick={onStop} />;
  }
  if (status === 'stopped') {
    return <IconAction label={STR.analysisEngine.searchAgain} icon={RotateCcw} onClick={onAgain} />;
  }
  if (status === 'error') {
    return <IconAction label={STR.analysisEngine.retry} icon={RotateCcw} onClick={onAgain} />;
  }
  return null;
}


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
  const { status, evaluation, settings } = engine;
  const isBroken = status === 'unsupported' || status === 'error';
  const state = statusText(status);
  const depth = evaluation ? `${STR.analysisEngine.depthShort} ${evaluation.depth}` : '';

  return (
    <section className="flex flex-col gap-2 rounded-lg border border-border bg-surface p-3">
      
      <div className="flex items-center gap-2">
        <Cpu aria-hidden className="size-4 shrink-0 text-ink-muted" />
        <Switch
          checked={settings.enabled}
          onCheckedChange={engine.setEnabled}
          aria-label={STR.analysisEngine.title}
          title={STR.analysisEngine.toggleHint}
        />

        <div className="ml-auto flex items-center gap-1">
          {state || depth ? (
            <p className="font-mono text-[10px] tracking-[0.08em] text-ink-faint uppercase tabular">
              {[state, depth].filter(Boolean).join(' · ')}
            </p>
          ) : null}
          <SearchAction status={status} onStop={engine.stop} onAgain={engine.searchAgain} />
          {settings.enabled ? (
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="size-7"
                  aria-label={STR.analysisEngine.settings}
                  title={STR.analysisEngine.settings}
                >
                  <Settings2 aria-hidden className="size-3.5" />
                </Button>
              </PopoverTrigger>
              
              <PopoverContent align="end" aria-label={STR.analysisEngine.settings}>
                <EngineSettings settings={settings} onChange={engine.setSettings} />
              </PopoverContent>
            </Popover>
          ) : null}
        </div>
      </div>

      {settings.enabled ? (
        <div className="flex flex-col gap-2">
          {status === 'unsupported' ? (
            <p className="text-xs text-ink-muted">{STR.analysis.unsupported}</p>
          ) : null}
          {status === 'error' ? (
            <p role="alert" className="text-xs text-danger">
              {STR.analysis.error}
            </p>
          ) : null}
          
          {status === 'stopped' ? (
            <p className="text-xs text-ink-faint">{STR.analysisEngine.incompleteHint}</p>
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
