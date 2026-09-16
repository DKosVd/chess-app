import { memo, useCallback, useEffect, useRef } from 'react';
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuLabel,
  ContextMenuSeparator,
  ContextMenuTrigger,
} from '@/components/ui/context-menu';
import { cn } from '@/lib/cn';
import type { MoveQualityBand } from '@/lib/move-quality';
import type { MoveListToken } from '@/lib/move-tree';
import { MOVE_QUALITY_TONE_CLASS, moveQualityLabel } from '@/ui/move-quality-label';
import { STR } from '@/ui/strings';
import type { FocusRequest } from './use-analysis-tree';




export interface MoveListMenu {
  
  canPromote: (nodeId: string) => boolean;
  onPromote: (nodeId: string) => void;
  onRemove: (nodeId: string) => void;
}


type RegisterItem = (nodeId: string, element: HTMLButtonElement | null) => void;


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


interface MoveButtonProps {
  token: Extract<MoveListToken, { kind: 'move' }>;
  
  quality: MoveQualityBand | null;
  isCurrent: boolean;
  onJump: (nodeId: string) => void;
  menu: MoveListMenu;
  register: RegisterItem;
}


const MoveButton = memo(function MoveButton({
  token,
  quality,
  isCurrent,
  onJump,
  menu,
  register,
}: MoveButtonProps) {
  const elementRef = useRef<HTMLButtonElement | null>(null);
  const canPromote = menu.canPromote(token.nodeId);

  const setRef = useCallback(
    (element: HTMLButtonElement | null) => {
      elementRef.current = element;
      register(token.nodeId, element);
    },
    [register, token.nodeId],
  );

  return (
    <ContextMenu>
      <ContextMenuTrigger asChild>
        <button
          ref={setRef}
          type="button"
          onClick={() => onJump(token.nodeId)}
          aria-current={isCurrent ? 'step' : undefined}
          
          
          aria-haspopup="menu"
          className={cn(
            
            'flex items-center gap-1 rounded px-1.5 py-1 text-left font-mono text-xs transition-colors',
            
            token.depth > 0 ? 'text-ink-faint' : 'text-ink-muted',
            isCurrent ? 'bg-primary/15 text-ink' : 'hover:bg-surface-2 hover:text-ink',
            
            'select-none [-webkit-touch-callout:none]',
          )}
        >
          <span className="truncate">{token.san}</span>
          {quality ? <QualityBadge quality={quality} /> : null}
        </button>
      </ContextMenuTrigger>

      <ContextMenuContent
        
        aria-label={`${STR.analysisBoard.moveMenuTitle} · ${token.san}`}
        onCloseAutoFocus={(event) => {
          
          
          event.preventDefault();
          const element = elementRef.current;
          if (element?.isConnected) element.focus();
        }}
      >
        
        <ContextMenuLabel className="font-mono text-ink">{token.san}</ContextMenuLabel>
        <ContextMenuSeparator />
        {canPromote ? (
          <ContextMenuItem onSelect={() => menu.onPromote(token.nodeId)}>
            {STR.analysisBoard.movePromote}
          </ContextMenuItem>
        ) : null}
        <ContextMenuItem variant="destructive" onSelect={() => menu.onRemove(token.nodeId)}>
          {STR.analysisBoard.moveRemove}
        </ContextMenuItem>
      </ContextMenuContent>
    </ContextMenu>
  );
});

export function MoveList({
  tokens,
  qualities,
  currentId,
  onJump,
  menu,
  focus,
}: {
  tokens: MoveListToken[];
  
  qualities: Map<string, MoveQualityBand | null>;
  
  currentId: string;
  onJump: (nodeId: string) => void;
  
  menu: MoveListMenu;
  
  focus: FocusRequest | null;
}) {
  const itemsRef = useRef(new Map<string, HTMLButtonElement>());
  const boxRef = useRef<HTMLDivElement>(null);

  const register = useCallback<RegisterItem>((nodeId, element) => {
    if (element) itemsRef.current.set(nodeId, element);
    else itemsRef.current.delete(nodeId);
  }, []);

  
  
  useEffect(() => {
    if (!focus) return;
    const target = focus.nodeId ? itemsRef.current.get(focus.nodeId) : null;
    (target ?? boxRef.current)?.focus();
  }, [focus]);

  return (
    
    
    
    
    <div
      ref={boxRef}
      tabIndex={-1}
      title={STR.analysisBoard.moveMenuHint}
      className="flex flex-col gap-2"
    >
      <p className="text-xs font-semibold tracking-wide text-ink-faint uppercase">
        {STR.analysisBoard.movesTitle}
      </p>

      {tokens.length === 0 ? (
        <p className="text-xs text-ink-faint">{STR.analysisBoard.movesEmpty}</p>
      ) : (
        <>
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
                  menu={menu}
                  register={register}
                />
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
