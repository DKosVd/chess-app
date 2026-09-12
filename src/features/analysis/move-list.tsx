import { cn } from '@/lib/cn';
import type { MoveQualityBand } from '@/lib/move-quality';
import type { MoveListToken } from '@/lib/move-tree';
import { MOVE_QUALITY_TONE_CLASS, moveQualityLabel } from '@/ui/move-quality-label';
import { STR } from '@/ui/strings';




function QualityBadge({ quality }: { quality: MoveQualityBand }) {
  return (
    <span
      title={moveQualityLabel(quality.id)}
      className={cn(
        'shrink-0 rounded border px-1 text-[10px] leading-4',
        MOVE_QUALITY_TONE_CLASS[quality.tone],
      )}
    >
      {STR.qualityShort[quality.id]}
    </span>
  );
}


function MoveButton({
  token,
  quality,
  isCurrent,
  onJump,
}: {
  token: Extract<MoveListToken, { kind: 'move' }>;
  
  quality: MoveQualityBand | null;
  isCurrent: boolean;
  onJump: (nodeId: string) => void;
}) {
  return (
    <button
      type="button"
      onClick={() => onJump(token.nodeId)}
      aria-current={isCurrent ? 'step' : undefined}
      className={cn(
        'flex items-center gap-1 rounded px-1.5 py-0.5 text-left font-mono text-xs transition-colors',
        
        token.depth > 0 ? 'text-ink-faint' : 'text-ink-muted',
        isCurrent ? 'bg-primary/15 text-ink' : 'hover:bg-surface-2 hover:text-ink',
      )}
    >
      <span className="truncate">{token.san}</span>
      {quality ? <QualityBadge quality={quality} /> : null}
    </button>
  );
}

export function MoveList({
  tokens,
  qualities,
  currentId,
  onJump,
}: {
  tokens: MoveListToken[];
  
  qualities: Map<string, MoveQualityBand | null>;
  
  currentId: string;
  onJump: (nodeId: string) => void;
}) {
  return (
    <div className="flex flex-col gap-2">
      <p className="text-xs font-semibold tracking-wide text-ink-faint uppercase">
        {STR.analysisBoard.movesTitle}
      </p>

      {tokens.length === 0 ? (
        <p className="text-xs text-ink-faint">{STR.analysisBoard.movesEmpty}</p>
      ) : (
        <div className="flex max-h-[420px] flex-wrap items-center gap-x-0.5 gap-y-1 overflow-y-auto rounded-md border border-border bg-surface-2/40 p-1.5">
          {tokens.map((token, index) => {
            if (token.kind === 'number') {
              return (
                <span key={`n-${index}`} className="font-mono text-xs text-ink-faint">
                  {token.text}
                </span>
              );
            }
            if (token.kind === 'open' || token.kind === 'close') {
              return (
                <span key={`p-${index}`} className="font-mono text-xs text-ink-faint">
                  {token.kind === 'open' ? '(' : ')'}
                </span>
              );
            }
            return (
              <MoveButton
                key={token.nodeId}
                token={token}
                quality={qualities.get(token.nodeId) ?? null}
                isCurrent={token.nodeId === currentId}
                onJump={onJump}
              />
            );
          })}
        </div>
      )}
    </div>
  );
}
