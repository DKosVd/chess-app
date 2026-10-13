import type { EngineLine } from '@/features/engine/utils/engine-client';
import { Tooltip } from '@/components/ui/tooltip';
import { STR } from '@/ui/strings';
import { useEngineLines } from '@/features/analysis/hooks/use-engine-lines';


export function EngineLines({
  fen,
  turn,
  lines,
  onPlay,
}: {
  fen: string;
  turn: 'w' | 'b';
  lines: EngineLine[];
  onPlay?: (uci: string) => void;
}) {
  const rows = useEngineLines(fen, turn, lines);

  if (rows.length === 0) {
    return <p className="text-xs text-ink-3">{STR.analysisEngine.linesWaiting}</p>;
  }

  return (
    <ol className="flex flex-col gap-1">
      {rows.map((row) => (
        <li key={row.multipv}>
          {onPlay ? (
            <Tooltip label={STR.analysisEngine.linePlay}>
              <button
                type="button"
                disabled={!row.uci}
                onClick={() => {
                  if (row.uci) onPlay(row.uci);
                }}
                className="flex w-full items-baseline gap-2.5 rounded-md border border-border bg-surface-2 px-2.5 py-2 text-left transition-colors hover:border-border-strong disabled:opacity-60"
              >
                
                <span
                  aria-hidden
                  className="size-2 shrink-0 rounded-full"
                  style={{ backgroundColor: row.color }}
                />
                <span className="w-14 shrink-0 font-mono text-[13px] text-live-text figure">
                  {row.score}
                </span>
                
                <span className="min-w-0 truncate font-mono text-[13px] text-ink-2">{row.san}</span>
              </button>
            </Tooltip>
          ) : (
            <div className="flex w-full items-baseline gap-2.5 rounded-md border border-border bg-surface-2 px-2.5 py-2 text-left">
              <span
                aria-hidden
                className="size-2 shrink-0 rounded-full"
                style={{ backgroundColor: row.color }}
              />
              <span className="w-14 shrink-0 font-mono text-[13px] text-live-text figure">
                {row.score}
              </span>
              <span className="min-w-0 truncate font-mono text-[13px] text-ink-2">{row.san}</span>
            </div>
          )}
        </li>
      ))}
    </ol>
  );
}
