import type { EngineLine } from '@/features/engine/engine-client';
import { STR } from '@/ui/strings';
import { useEngineLines } from './use-engine-lines';


export function EngineLines({
  fen,
  turn,
  lines,
  onPlay,
}: {
  fen: string;
  turn: 'w' | 'b';
  lines: EngineLine[];
  onPlay: (uci: string) => void;
}) {
  const rows = useEngineLines(fen, turn, lines);

  if (rows.length === 0) {
    return <p className="text-xs text-ink-faint">{STR.analysisEngine.linesWaiting}</p>;
  }

  return (
    <ol className="flex flex-col gap-1">
      {rows.map((row) => (
        <li key={row.multipv}>
          <button
            type="button"
            disabled={!row.uci}
            title={STR.analysisEngine.linePlay}
            onClick={() => {
              if (row.uci) onPlay(row.uci);
            }}
            className="flex w-full items-baseline gap-2 rounded-md border border-border bg-surface-2/40 px-2.5 py-1.5 text-left transition-colors hover:border-border-strong disabled:opacity-60"
          >
            
            <span
              aria-hidden
              className="size-1.5 shrink-0 rounded-full"
              style={{ backgroundColor: row.color }}
            />
            <span className="w-12 shrink-0 font-mono text-xs text-ink-muted tabular">
              {row.score}
            </span>
            
            <span className="min-w-0 truncate font-mono text-xs text-ink">{row.san}</span>
          </button>
        </li>
      ))}
    </ol>
  );
}
