import { CircleStop, Cpu, Play, RotateCcw, Settings2, type LucideIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Switch } from '@/components/ui/switch';
import { Tooltip } from '@/components/ui/tooltip';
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


function ActionButton({
  label,
  icon: Icon,
  onClick,
}: {
  label: string;
  icon: LucideIcon;
  onClick: () => void;
}) {
  return (
    <Button variant="ghost" size="sm" className="h-7 gap-1.5 px-2 text-xs" onClick={onClick}>
      <Icon aria-hidden className="size-3.5" />
      {label}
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
    return <ActionButton label={STR.analysisEngine.stop} icon={CircleStop} onClick={onStop} />;
  }
  if (status === 'stopped') {
    return (
      <ActionButton label={STR.analysisEngine.searchAgain} icon={RotateCcw} onClick={onAgain} />
    );
  }
  if (status === 'error') {
    return <ActionButton label={STR.analysisEngine.retry} icon={RotateCcw} onClick={onAgain} />;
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
        <Cpu aria-hidden className="size-4 shrink-0 text-ink-2" />
        
        <Tooltip label={STR.analysisEngine.toggleHint}>
          <Switch
            checked={settings.enabled}
            onCheckedChange={engine.setEnabled}
            aria-label={STR.analysisEngine.title}
          />
        </Tooltip>

        <div className="ml-auto flex items-center gap-1">
          
          {state || depth ? (
            <p role="status" className="figure text-[11px] text-ink-3">
              {state}
              {depth ? <span aria-hidden="true"> · {depth}</span> : null}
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
                >
                  <Settings2 aria-hidden className="size-3.5" />
                </Button>
              </PopoverTrigger>
              
              <PopoverContent align="end" aria-label={STR.analysisEngine.settings}>
                <EngineSettings
                  settings={settings}
                  threads={engine.threads}
                  build={engine.build}
                  engineNet={engine.engineNet}
                  onSelectNet={engine.setEngineNet}
                  onChange={engine.setSettings}
                />
              </PopoverContent>
            </Popover>
          ) : null}
        </div>
      </div>

      {settings.enabled ? (
        <div className="flex flex-col gap-2">
          {status === 'unsupported' ? (
            <p className="text-xs text-ink-2">{STR.analysis.unsupported}</p>
          ) : null}
          {status === 'error' ? (
            <p role="alert" className="text-xs text-miss-text">
              {STR.analysis.error}
            </p>
          ) : null}
          
          {status === 'stopped' ? (
            <p className="text-xs text-ink-3">{STR.analysisEngine.incompleteHint}</p>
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
      ) : (
        
        <div className="flex flex-col items-start gap-2">
          <p className="text-xs font-medium text-ink-2">{STR.analysisEngine.offTitle}</p>
          <p className="text-xs text-ink-3">{STR.analysisEngine.offText}</p>
          <Button
            variant="outline"
            size="sm"
            className="h-7 px-2 text-xs"
            onClick={() => engine.setEnabled(true)}
          >
            <Play aria-hidden className="size-3.5" />
            {STR.analysisEngine.offCta}
          </Button>
        </div>
      )}
    </section>
  );
}
