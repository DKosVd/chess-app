import {
  Fragment,
  memo,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type MouseEvent as ReactMouseEvent,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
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
import { formatEvaluation } from '@/lib/format-eval';
import { useMoveAnnotations, useMoveNotation } from './board-extras-store';
import { moveNotationText, type MoveNotation } from './move-notation';
import type { MoveQualityBand } from '@/lib/move-quality';
import type { PgnEvaluation } from '@/lib/pgn-eval';
import type { MoveListToken } from '@/lib/move-tree';
import { evaluationLabel } from '@/ui/evaluation-label';
import { MOVE_QUALITY_TONE_CLASS, moveQualityLabel } from '@/ui/move-quality-label';
import { STR } from '@/ui/strings';
import { moveRows, type MoveRow, type MoveRowNote, type MoveRowStep } from './move-rows';
import { scrollTopForItem } from './move-list-scroll';




export interface MoveListMenu {
  
  canPromote: (nodeId: string) => boolean;
  onPromote: (nodeId: string) => void;
  onRemove: (nodeId: string) => void;
}


export interface MoveListFocus {
  
  nodeId: string | null;
}


export interface MoveListAnnotation {
  
  text: string;
  
  title: string;
  
  className: string;
}


type RegisterItem = (nodeId: string, element: HTMLButtonElement | null) => void;


function sanWithGlyph(token: MoveRowStep, notation: MoveNotation): string {
  return `${moveNotationText(token.san, token.uci, notation)}${token.glyph ?? ''}`;
}


function EvaluationMark({ evaluation }: { evaluation: PgnEvaluation }) {
  const label = evaluationLabel(evaluation);
  return (
    <span className="shrink-0 text-[11px] text-ink-3" title={label}>
      <span aria-hidden="true">{evaluation}</span>
      <span className="sr-only">{label}</span>
    </span>
  );
}


function EvalNumber({ evalCp }: { evalCp: number }) {
  const text = formatEvaluation(evalCp);
  const label = `${STR.evaluation.record}: ${text}`;
  return (
    <span className="shrink-0 text-[11px] text-ink-3" title={label}>
      <span aria-hidden="true">{text}</span>
      <span className="sr-only">{label}</span>
    </span>
  );
}


function QualityBadge({ quality }: { quality: MoveQualityBand }) {
  return (
    <span
      title={moveQualityLabel(quality.id)}
      className={cn(
        'shrink-0 rounded border px-1 text-[11px] leading-4',
        MOVE_QUALITY_TONE_CLASS[quality.tone],
      )}
    >
      {STR.qualityShort[quality.id]}
    </span>
  );
}


interface StepProps {
  token: MoveRowStep;
  
  quality: MoveQualityBand | null;
  
  annotation?: MoveListAnnotation | null;
  isCurrent: boolean;
  
  interactive: boolean;
  
  hasMenu: boolean;
  register: RegisterItem;
}


function StepButton({
  token,
  quality,
  annotation = null,
  isCurrent,
  interactive,
  hasMenu,
  register,
}: StepProps) {
  const setRef = useCallback(
    (element: HTMLButtonElement | null) => register(token.nodeId, element),
    [register, token.nodeId],
  );

  
  const mark = annotation ? (
    <span
      title={annotation.title}
      className={cn('shrink-0 text-[11px] leading-4 font-semibold', annotation.className)}
    >
      <span aria-hidden="true">{annotation.text}</span>
      <span className="sr-only">{annotation.title}</span>
    </span>
  ) : null;

  
  const showQuality = useMoveAnnotations();
  
  const notation = useMoveNotation();

  const className = cn(
    
    'flex h-9 min-w-0 items-center gap-1 rounded px-1.5 text-left font-mono text-[13px] transition-colors',
    
    token.depth > 0 ? 'text-ink-3' : 'text-ink',
    
    
    isCurrent ? 'bg-accent-soft' : 'hover:bg-surface-3',
  );

  
  if (!interactive) {
    return (
      <span className={className} title={sanWithGlyph(token, notation)}>
        <span className="min-w-0 truncate">{sanWithGlyph(token, notation)}</span>
        {token.evalCp !== undefined ? <EvalNumber evalCp={token.evalCp} /> : null}
        {token.evaluation ? <EvaluationMark evaluation={token.evaluation} /> : null}
        {mark}
        {showQuality && quality ? <QualityBadge quality={quality} /> : null}
      </span>
    );
  }

  return (
    <button
      ref={setRef}
      
      
      data-node-id={token.nodeId}
      type="button"
      aria-current={isCurrent ? 'step' : undefined}
      
      
      aria-haspopup={hasMenu ? 'menu' : undefined}
      
      title={sanWithGlyph(token, notation)}
      className={className}
    >
      
      <span className="min-w-0 truncate">{sanWithGlyph(token, notation)}</span>
      {token.evalCp !== undefined ? <EvalNumber evalCp={token.evalCp} /> : null}
      {token.evaluation ? <EvaluationMark evaluation={token.evaluation} /> : null}
      {mark}
      {showQuality && quality ? <QualityBadge quality={quality} /> : null}
    </button>
  );
}


interface RowProps {
  token: MoveRowStep;
  quality: MoveQualityBand | null;
  
  annotation?: MoveListAnnotation | null;
  isCurrent: boolean;
  interactive: boolean;
  hasMenu: boolean;
  register: RegisterItem;
}


export function isSameMoveRow(prev: RowProps, next: RowProps): boolean {
  return (
    prev.token.nodeId === next.token.nodeId &&
    prev.token.san === next.token.san &&
    prev.token.ply === next.token.ply &&
    prev.token.depth === next.token.depth &&
    prev.annotation?.text === next.annotation?.text &&
    prev.annotation?.title === next.annotation?.title &&
    prev.annotation?.className === next.annotation?.className &&
    prev.isCurrent === next.isCurrent &&
    prev.interactive === next.interactive &&
    prev.hasMenu === next.hasMenu &&
    prev.quality?.id === next.quality?.id &&
    prev.quality?.tone === next.quality?.tone &&
    prev.register === next.register
  );
}

const Step = memo(StepButton, isSameMoveRow);


const NUMBER_CELL = 'flex w-14 items-center justify-end gap-0.5 font-mono text-[13px] text-ink-3';



function MoveNote({ note, depth }: { note: MoveRowNote; depth: number }) {
  return (
    <li
      data-move-note=""
      style={{ paddingInlineStart: depth * 16 }}
      className={cn(
        
        
        
        
        'my-1 flex flex-col gap-0.5 rounded-sm bg-surface px-2.5 py-1.5 text-[13px] leading-relaxed break-words',
        
        
        depth > 0 ? 'text-ink-2' : 'text-ink',
      )}
    >
      {note.move ? (
        
        <span className="font-mono text-[12px] text-ink-3">{note.move}</span>
      ) : null}
      <span>{note.text}</span>
    </li>
  );
}


export interface MoveListProps {
  
  tokens: MoveListToken[];
  
  qualities?: Map<string, MoveQualityBand | null>;
  
  currentId?: string | null;
  
  onJump?: (nodeId: string) => void;
  
  focus?: MoveListFocus | null;
  
  menu?: MoveListMenu;
  
  annotationOf?: (nodeId: string) => MoveListAnnotation | null;
  
  header?: ReactNode;
  
  title?: string;
  
  empty?: string;
}


export const MoveList = memo(function MoveList({
  tokens,
  qualities,
  currentId = null,
  onJump,
  focus = null,
  menu,
  annotationOf,
  header,
  title = STR.gameHistory.title,
  empty = STR.gameHistory.empty,
}: MoveListProps) {
  const itemsRef = useRef(new Map<string, HTMLButtonElement>());
  const boxRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLOListElement>(null);
  
  const targetRef = useRef<string | null>(null);
  const [open, setOpen] = useState(false);
  
  const [menuNodeId, setMenuNodeId] = useState<string | null>(null);

  const rows = useMemo(() => moveRows(tokens), [tokens]);
  
  const interactive = Boolean(onJump || menu);

  const register = useCallback<RegisterItem>((nodeId, element) => {
    if (element) itemsRef.current.set(nodeId, element);
    else itemsRef.current.delete(nodeId);
  }, []);

  
  
  
  
  useEffect(() => {
    if (!focus) return;
    const target = focus.nodeId ? itemsRef.current.get(focus.nodeId) : null;
    (target ?? boxRef.current)?.focus({ preventScroll: true });
  }, [focus]);

  
  
  
  
  
  useEffect(() => {
    if (!currentId) return;
    const list = listRef.current;
    const item = itemsRef.current.get(currentId);
    if (!list || !item) return;

    const boxRect = list.getBoundingClientRect();
    const itemRect = item.getBoundingClientRect();
    const next = scrollTopForItem(
      {
        top: boxRect.top,
        bottom: boxRect.bottom,
        scrollTop: list.scrollTop,
        scrollHeight: list.scrollHeight,
        clientHeight: list.clientHeight,
      },
      { top: itemRect.top, bottom: itemRect.bottom },
    );
    if (next !== null) list.scrollTop = next;
  }, [currentId]);

  
  const rowNodeId = (target: EventTarget | null): string | null =>
    target instanceof Element
      ? (target.closest<HTMLElement>('[data-node-id]')?.dataset.nodeId ?? null)
      : null;

  
  const handleContextMenu = (event: ReactMouseEvent<HTMLOListElement>): void => {
    targetRef.current = rowNodeId(event.target);
    if (!targetRef.current) event.preventDefault();
  };

  
  const handlePointerDown = (event: ReactPointerEvent<HTMLOListElement>): void => {
    targetRef.current = rowNodeId(event.target);
  };

  
  const handleClick = (event: ReactMouseEvent<HTMLOListElement>): void => {
    const nodeId = rowNodeId(event.target);
    if (nodeId && onJump) onJump(nodeId);
  };

  
  const handleKeyDown = (event: ReactKeyboardEvent<HTMLOListElement>): void => {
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
        cancelable: true,
        clientX: rect.left + rect.width / 2,
        clientY: rect.top + rect.height / 2,
      }),
    );
  };

  
  const target = menuNodeId
    ? tokens.find(
        (token): token is MoveRowStep => token.kind === 'move' && token.nodeId === menuNodeId,
      )
    : undefined;

  const handleOpenChange = (next: boolean): void => {
    
    
    if (next && !targetRef.current) return;
    setOpen(next);
    setMenuNodeId(next ? targetRef.current : null);
  };

  
  const cell = (token: MoveRowStep) => (
    <Step
      token={token}
      quality={qualities?.get(token.nodeId) ?? null}
      annotation={annotationOf?.(token.nodeId) ?? null}
      isCurrent={token.nodeId === currentId}
      interactive={interactive}
      hasMenu={Boolean(menu)}
      register={register}
    />
  );

  const list = (
    <ol
      ref={listRef}
      
      
      aria-label={title}
      onClick={onJump ? handleClick : undefined}
      onContextMenuCapture={menu ? handleContextMenu : undefined}
      onPointerDown={menu ? handlePointerDown : undefined}
      onKeyDown={menu ? handleKeyDown : undefined}
      
      
      
      
      
      
      
      
      
      
      
      className="relative flex min-h-0 flex-1 flex-col gap-0.5 overflow-y-auto p-1.5"
    >
      {rows.map((row: MoveRow) => {
        
        const steps = [row.white, row.black].filter((step): step is MoveRowStep => Boolean(step));
        return (
          <Fragment
            key={`${row.depth}-${row.number}-${row.white?.nodeId ?? row.black?.nodeId ?? ''}`}
          >
            
            {row.notes
              .filter((note) => note.placement === 'before')
              .map((note) => (
                <MoveNote key={`${note.nodeId}-before`} note={note} depth={row.depth} />
              ))}
            <li
              
              style={{ paddingInlineStart: row.depth * 16 }}
              className="grid grid-cols-[3.5rem_minmax(0,1fr)_minmax(0,1fr)] items-center gap-x-1"
            >
              <span className={NUMBER_CELL}>
                {row.open ? <span aria-hidden>(</span> : null}
                <span>{row.number}</span>
              </span>
              {steps.map((step, index) => (
                
                
                <span key={step.nodeId} className="flex min-w-0 items-center gap-0.5">
                  {cell(step)}
                  {row.close && index === steps.length - 1 ? (
                    <span aria-hidden className="font-mono text-[13px] text-ink-3">
                      )
                    </span>
                  ) : null}
                </span>
              ))}
            </li>
            
            {row.notes
              .filter((note) => note.placement === 'after')
              .map((note) => (
                <MoveNote key={`${note.nodeId}-after`} note={note} depth={row.depth} />
              ))}
          </Fragment>
        );
      })}
    </ol>
  );

  
  const box = (
    <div className="flex max-h-[420px] min-h-0 flex-col overflow-hidden rounded-md border border-border bg-surface-2">
      {header ? (
        
        
        <div className="shrink-0 border-b border-border bg-surface p-2">{header}</div>
      ) : null}

      {rows.length === 0 ? (
        
        <p className="p-2 text-[13px] text-ink-2">{empty}</p>
      ) : menu ? (
        
        <ContextMenu open={open} onOpenChange={handleOpenChange}>
          <ContextMenuTrigger asChild>{list}</ContextMenuTrigger>
          {target ? (
            <ContextMenuContent
              
              aria-label={`${STR.gameHistory.moveMenuTitle} · ${target.san}`}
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
                  {STR.gameHistory.movePromote}
                </ContextMenuItem>
              ) : null}
              <ContextMenuItem variant="destructive" onSelect={() => menu.onRemove(target.nodeId)}>
                {STR.gameHistory.moveRemove}
              </ContextMenuItem>
            </ContextMenuContent>
          ) : null}
        </ContextMenu>
      ) : (
        list
      )}
    </div>
  );

  return (
    
    
    
    
    
    <div
      ref={boxRef}
      tabIndex={-1}
      
      
      data-move-list=""
      title={menu ? STR.gameHistory.moveMenuHint : onJump ? STR.gameHistory.jumpHint : undefined}
      className="flex flex-col"
    >
      {rows.length === 0 && !header ? (
        
        
        <p className="text-[13px] text-ink-2">{empty}</p>
      ) : (
        box
      )}
    </div>
  );
});
