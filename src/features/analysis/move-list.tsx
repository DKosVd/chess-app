import {
  memo,
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type MouseEvent as ReactMouseEvent,
  type PointerEvent as ReactPointerEvent,
} from 'react';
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


type MoveToken = Extract<MoveListToken, { kind: 'move' }>;


interface MoveRowProps {
  token: MoveToken;
  
  quality: MoveQualityBand | null;
  isCurrent: boolean;
  register: RegisterItem;
}


export function isSameMoveRow(prev: MoveRowProps, next: MoveRowProps): boolean {
  return (
    prev.token.nodeId === next.token.nodeId &&
    prev.token.san === next.token.san &&
    prev.token.ply === next.token.ply &&
    prev.token.depth === next.token.depth &&
    prev.isCurrent === next.isCurrent &&
    prev.quality?.id === next.quality?.id &&
    prev.quality?.tone === next.quality?.tone &&
    prev.register === next.register
  );
}


function MoveRow({ token, quality, isCurrent, register }: MoveRowProps) {
  const setRef = useCallback(
    (element: HTMLButtonElement | null) => register(token.nodeId, element),
    [register, token.nodeId],
  );

  return (
    <button
      ref={setRef}
      
      
      data-node-id={token.nodeId}
      type="button"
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
  );
}

const MoveRowItem = memo(MoveRow, isSameMoveRow);


interface MoveListProps {
  tokens: MoveListToken[];
  
  qualities: Map<string, MoveQualityBand | null>;
  
  currentId: string;
  onJump: (nodeId: string) => void;
  
  menu: MoveListMenu;
  
  focus: FocusRequest | null;
}


export const MoveList = memo(function MoveList({
  tokens,
  qualities,
  currentId,
  onJump,
  menu,
  focus,
}: MoveListProps) {
  const itemsRef = useRef(new Map<string, HTMLButtonElement>());
  const boxRef = useRef<HTMLDivElement>(null);
  
  const targetRef = useRef<string | null>(null);
  const [open, setOpen] = useState(false);
  
  const [menuNodeId, setMenuNodeId] = useState<string | null>(null);

  const register = useCallback<RegisterItem>((nodeId, element) => {
    if (element) itemsRef.current.set(nodeId, element);
    else itemsRef.current.delete(nodeId);
  }, []);

  
  
  useEffect(() => {
    if (!focus) return;
    const target = focus.nodeId ? itemsRef.current.get(focus.nodeId) : null;
    (target ?? boxRef.current)?.focus();
  }, [focus]);

  
  const rowNodeId = (target: EventTarget | null): string | null =>
    target instanceof Element
      ? (target.closest<HTMLElement>('[data-node-id]')?.dataset.nodeId ?? null)
      : null;

  
  const handleContextMenu = (event: ReactMouseEvent<HTMLDivElement>): void => {
    targetRef.current = rowNodeId(event.target);
    if (!targetRef.current) event.preventDefault();
  };

  
  const handlePointerDown = (event: ReactPointerEvent<HTMLDivElement>): void => {
    targetRef.current = rowNodeId(event.target);
  };

  
  const handleClick = (event: ReactMouseEvent<HTMLDivElement>): void => {
    const nodeId = rowNodeId(event.target);
    if (nodeId) onJump(nodeId);
  };

  
  const handleKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>): void => {
    if (event.key !== 'ContextMenu' && !(event.shiftKey && event.key === 'F10')) return;
    const row =
      event.target instanceof Element ? event.target.closest<HTMLElement>('[data-node-id]') : null;
    if (!row) return;
    event.preventDefault();
    targetRef.current = row.dataset.nodeId ?? null;
    
    
    const rect = row.getBoundingClientRect();
    row.dispatchEvent(
      new MouseEvent('contextmenu', {
        bubbles: true,
        clientX: rect.left + rect.width / 2,
        clientY: rect.top + rect.height / 2,
      }),
    );
  };

  const handleOpenChange = (next: boolean): void => {
    
    
    if (next && !targetRef.current) return;
    setOpen(next);
    setMenuNodeId(next ? targetRef.current : null);
  };

  
  const target = menuNodeId
    ? tokens.find(
        (token): token is MoveToken => token.kind === 'move' && token.nodeId === menuNodeId,
      )
    : undefined;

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
        
        <ContextMenu open={open} onOpenChange={handleOpenChange}>
          <ContextMenuTrigger asChild>
            <div
              onClick={handleClick}
              onContextMenuCapture={handleContextMenu}
              onPointerDown={handlePointerDown}
              onKeyDown={handleKeyDown}
              className="flex max-h-[420px] flex-wrap items-center gap-x-0.5 gap-y-1 overflow-y-auto rounded-md border border-border bg-surface-2/40 p-1.5"
            >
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
                  <MoveRowItem
                    key={token.nodeId}
                    token={token}
                    quality={qualities.get(token.nodeId) ?? null}
                    isCurrent={token.nodeId === currentId}
                    register={register}
                  />
                );
              })}
            </div>
          </ContextMenuTrigger>

          {target ? (
            <ContextMenuContent
              
              aria-label={`${STR.analysisBoard.moveMenuTitle} · ${target.san}`}
              onCloseAutoFocus={(event) => {
                
                
                event.preventDefault();
                const element = targetRef.current ? itemsRef.current.get(targetRef.current) : null;
                if (element?.isConnected) element.focus();
              }}
            >
              
              <ContextMenuLabel className="font-mono text-ink">{target.san}</ContextMenuLabel>
              <ContextMenuSeparator />
              {menu.canPromote(target.nodeId) ? (
                <ContextMenuItem onSelect={() => menu.onPromote(target.nodeId)}>
                  {STR.analysisBoard.movePromote}
                </ContextMenuItem>
              ) : null}
              <ContextMenuItem variant="destructive" onSelect={() => menu.onRemove(target.nodeId)}>
                {STR.analysisBoard.moveRemove}
              </ContextMenuItem>
            </ContextMenuContent>
          ) : null}
        </ContextMenu>
      )}
    </div>
  );
});
