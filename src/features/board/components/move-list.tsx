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
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/cn';
import { formatEvaluation } from '@/lib/format-eval';
import {
  useMoveAnnotations,
  useMoveListView,
  useMoveNotation,
} from '@/features/board/hooks/board-extras-store';
import { moveNotationText, type MoveNotation } from '@/features/board/utils/move-notation';
import type { MoveListView } from '@/features/board/utils/move-list-view';
import type { MoveQualityBand } from '@/lib/move-quality';
import type { PgnEvaluation } from '@/lib/pgn-eval';
import { EVALUATION_ORDER } from '@/lib/pgn-eval';
import type { MoveListToken } from '@/lib/move-tree';
import { evaluationLabel } from '@/ui/evaluation-label';
import { MOVE_QUALITY_TONE_CLASS, moveQualityLabel } from '@/ui/move-quality-label';
import { STR } from '@/ui/strings';
import {
  moveRows,
  type MoveRow,
  type MoveRowNote,
  type MoveRowStep,
} from '@/features/board/utils/move-rows';
import { scrollTopForItem } from '@/features/board/utils/move-list-scroll';




export interface MoveListMenu {
  
  canPromote: (nodeId: string) => boolean;
  onPromote: (nodeId: string) => void;
  
  canPromoteLine?: (nodeId: string) => boolean;
  onPromoteLine?: (nodeId: string) => void;
  
  onComment?: (nodeId: string) => void;
  
  onEvaluate?: (nodeId: string) => void;
  onRemove: (nodeId: string) => void;
}


export interface MoveListEvaluationEditor {
  
  editingId: string | null;
  
  text: string;
  
  glyph: PgnEvaluation | null;
  
  error: string | null;
  onStart: (nodeId: string) => void;
  onTextChange: (text: string) => void;
  onGlyphChange: (glyph: PgnEvaluation | null) => void;
  onCancel: () => void;
  onSubmit: () => void;
}


export interface MoveListCommentEditor {
  
  editingId: string | null;
  draft: string;
  onStart: (nodeId: string) => void;
  onChange: (text: string) => void;
  onCancel: () => void;
  onSubmit: () => void;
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
  
  view: MoveListView;
  register: RegisterItem;
}


function StepContent({
  token,
  quality,
  annotation,
  view,
}: Pick<StepProps, 'token' | 'quality' | 'annotation' | 'view'>) {
  
  const showQuality = useMoveAnnotations();
  
  const notation = useMoveNotation();
  const text = sanWithGlyph(token, notation);

  
  const mark = annotation ? (
    <span
      title={annotation.title}
      className={cn('shrink-0 text-[11px] leading-4 font-semibold', annotation.className)}
    >
      <span aria-hidden="true">{annotation.text}</span>
      <span className="sr-only">{annotation.title}</span>
    </span>
  ) : null;

  return (
    <>
      
      <span className={view === 'inline' ? undefined : 'min-w-0 truncate'}>{text}</span>
      {token.evalCp !== undefined ? <EvalNumber evalCp={token.evalCp} /> : null}
      {token.evaluation ? <EvaluationMark evaluation={token.evaluation} /> : null}
      {mark}
      {showQuality && quality ? <QualityBadge quality={quality} /> : null}
    </>
  );
}


function StepButton({
  token,
  quality,
  annotation = null,
  isCurrent,
  interactive,
  hasMenu,
  view,
  register,
}: StepProps) {
  const setRef = useCallback(
    (element: HTMLButtonElement | null) => register(token.nodeId, element),
    [register, token.nodeId],
  );

  
  const notation = useMoveNotation();

  const className = cn(
    view === 'inline'
      ? 
        
        'inline-flex items-center gap-1 rounded px-1 text-left font-mono text-[13px] transition-colors'
      : 
        'flex h-9 min-w-0 items-center gap-1 rounded px-1.5 text-left font-mono text-[13px] transition-colors',
    
    token.depth > 0 ? 'text-ink-3' : 'text-ink',
    
    
    isCurrent ? 'bg-accent-soft' : 'hover:bg-surface-3',
  );

  
  if (!interactive) {
    return (
      <span className={className} title={sanWithGlyph(token, notation)}>
        <StepContent token={token} quality={quality} annotation={annotation} view={view} />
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
      <StepContent token={token} quality={quality} annotation={annotation} view={view} />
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
  
  view: MoveListView;
  register: RegisterItem;
}


export function isSameMoveRow(prev: RowProps, next: RowProps): boolean {
  return (
    prev.token.nodeId === next.token.nodeId &&
    prev.token.san === next.token.san &&
    prev.token.ply === next.token.ply &&
    prev.token.depth === next.token.depth &&
    
    
    
    prev.token.glyph === next.token.glyph &&
    prev.token.evaluation === next.token.evaluation &&
    prev.token.evalCp === next.token.evalCp &&
    prev.annotation?.text === next.annotation?.text &&
    prev.annotation?.title === next.annotation?.title &&
    prev.annotation?.className === next.annotation?.className &&
    prev.isCurrent === next.isCurrent &&
    prev.interactive === next.interactive &&
    prev.hasMenu === next.hasMenu &&
    
    prev.view === next.view &&
    prev.quality?.id === next.quality?.id &&
    prev.quality?.tone === next.quality?.tone &&
    prev.register === next.register
  );
}

const Step = memo(StepButton, isSameMoveRow);


const NUMBER_CELL = 'flex w-14 items-center justify-end gap-0.5 font-mono text-[13px] text-ink-3';


const INLINE_NUMBER = 'text-ink-3';



function MoveNote({ note, depth, view }: { note: MoveRowNote; depth: number; view: MoveListView }) {
  if (view === 'inline') {
    return (
      <li
        data-move-note=""
        className={cn(
          
          
          'mx-1 inline font-sans italic break-words',
          
          
          depth > 0 ? 'text-ink-3' : 'text-ink-2',
        )}
      >
        <span aria-hidden="true">{'{'}</span>
        {note.text}
        <span aria-hidden="true">{'}'}</span>
      </li>
    );
  }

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
  
  footer?: ReactNode;
  
  nav?: ReactNode;
  
  title?: string;
  
  comment?: MoveListCommentEditor;
  
  evaluation?: MoveListEvaluationEditor;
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
  footer,
  nav,
  title = STR.gameHistory.title,
  comment,
  evaluation,
}: MoveListProps) {
  const itemsRef = useRef(new Map<string, HTMLButtonElement>());
  const boxRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLOListElement>(null);
  
  const targetRef = useRef<string | null>(null);
  const [open, setOpen] = useState(false);
  
  const [menuNodeId, setMenuNodeId] = useState<string | null>(null);

  const rows = useMemo(() => moveRows(tokens), [tokens]);
  
  const interactive = Boolean(onJump || menu);

  
  
  
  const view = useMoveListView();
  const inline = view === 'inline';
  
  const space = inline ? ' ' : null;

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
      view={view}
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
      
      
      
      
      
      
      
      
      
      
      
      className={cn(
        'relative min-h-0 flex-1 overflow-y-auto p-1.5',
        
        
        inline ? 'font-mono text-[13px] leading-relaxed' : 'flex flex-col gap-0.5',
      )}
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
                <MoveNote key={`${note.nodeId}-before`} note={note} depth={row.depth} view={view} />
              ))}
            <li
              
              style={{ paddingInlineStart: row.depth * 16 }}
              className={
                inline
                  ? 
                    
                    'inline'
                  : 'grid grid-cols-[3.5rem_minmax(0,1fr)_minmax(0,1fr)] items-center gap-x-1'
              }
            >
              <span className={inline ? INLINE_NUMBER : NUMBER_CELL}>
                
                {space}
                {row.open ? <span aria-hidden>(</span> : null}
                <span>{row.number}</span>
                {space}
              </span>
              {steps.map((step, index) => (
                
                
                <span
                  key={step.nodeId}
                  className={inline ? undefined : 'flex min-w-0 items-center gap-0.5'}
                >
                  {inline && index > 0 ? space : null}
                  {cell(step)}
                  {row.close && index === steps.length - 1 ? (
                    <span aria-hidden className="font-mono text-[13px] text-ink-3">
                      )
                    </span>
                  ) : null}
                </span>
              ))}
            </li>
            
            {comment &&
            comment.editingId !== null &&
            steps.some((step) => step.nodeId === comment.editingId) ? (
              <li
                style={{ paddingInlineStart: row.depth * 16 }}
                className="my-1 flex flex-col gap-1.5 rounded-md border border-border-strong bg-surface p-2"
              >
                <form
                  className="flex flex-col gap-1.5"
                  onSubmit={(event) => {
                    event.preventDefault();
                    comment.onSubmit();
                  }}
                >
                  <Textarea
                    value={comment.draft}
                    onChange={(event) => comment.onChange(event.target.value)}
                    onKeyDown={(event) => {
                      
                      
                      if (event.key === 'Escape') comment.onCancel();
                    }}
                    rows={2}
                    autoFocus
                    aria-label={STR.gameHistory.commentLabel}
                    placeholder={STR.gameHistory.commentPlaceholder}
                    className="text-xs"
                  />
                  <div className="flex items-center gap-2">
                    <Button type="submit" size="sm">
                      {STR.gameHistory.commentSave}
                    </Button>
                    <Button type="button" size="sm" variant="ghost" onClick={comment.onCancel}>
                      {STR.gameHistory.commentCancel}
                    </Button>
                  </div>
                </form>
              </li>
            ) : null}
            
            {evaluation &&
            evaluation.editingId !== null &&
            steps.some((step) => step.nodeId === evaluation.editingId) ? (
              <li
                style={{ paddingInlineStart: row.depth * 16 }}
                className="my-1 flex flex-col gap-1.5 rounded-md border border-border-strong bg-surface p-2"
              >
                <form
                  className="flex flex-col gap-1.5"
                  onSubmit={(event) => {
                    event.preventDefault();
                    evaluation.onSubmit();
                  }}
                >
                  <div className="flex flex-wrap items-center gap-1.5">
                    <Input
                      value={evaluation.text}
                      onChange={(event) => evaluation.onTextChange(event.target.value)}
                      onKeyDown={(event) => {
                        if (event.key === 'Escape') evaluation.onCancel();
                      }}
                      autoFocus
                      aria-label={STR.gameHistory.evalLabel}
                      placeholder={STR.gameHistory.evalPlaceholder}
                      spellCheck={false}
                      className="h-8 w-28 font-mono text-xs"
                    />
                    <div
                      role="group"
                      aria-label={STR.gameHistory.evalGlyphLabel}
                      className="flex flex-wrap items-center gap-1"
                    >
                      {EVALUATION_ORDER.map((glyph) => (
                        <button
                          key={glyph}
                          type="button"
                          aria-pressed={evaluation.glyph === glyph}
                          aria-label={evaluationLabel(glyph)}
                          onClick={() =>
                            evaluation.onGlyphChange(evaluation.glyph === glyph ? null : glyph)
                          }
                          className={cn(
                            'inline-flex h-8 min-w-8 items-center justify-center rounded-[5px] border px-1 font-mono text-[13px] transition-colors',
                            evaluation.glyph === glyph
                              ? 'border-accent text-ink'
                              : 'border-border text-ink-2 hover:bg-surface-2',
                          )}
                        >
                          {glyph}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button type="submit" size="sm">
                      {STR.gameHistory.commentSave}
                    </Button>
                    <Button type="button" size="sm" variant="ghost" onClick={evaluation.onCancel}>
                      {STR.gameHistory.commentCancel}
                    </Button>
                  </div>
                  {evaluation.error === null ? null : (
                    <p role="alert" className="text-xs text-miss-text">
                      {evaluation.error}
                    </p>
                  )}
                </form>
              </li>
            ) : null}
            
            {row.notes
              .filter((note) => note.placement === 'after')
              .map((note) => (
                <MoveNote key={`${note.nodeId}-after`} note={note} depth={row.depth} view={view} />
              ))}
          </Fragment>
        );
      })}
    </ol>
  );

  
  const box = (
    
    
    <div className="flex h-[420px] max-h-[420px] min-h-[420px] flex-col overflow-hidden rounded-md border border-border bg-surface-2">
      {header ? (
        
        
        <div className="shrink-0 border-b border-border bg-surface p-2">{header}</div>
      ) : null}

      {rows.length === 0 ? null : menu ? (
        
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
              
              {menu.canPromoteLine?.(target.nodeId) && menu.onPromoteLine ? (
                <ContextMenuItem onSelect={() => menu.onPromoteLine?.(target.nodeId)}>
                  {STR.gameHistory.movePromoteLine}
                </ContextMenuItem>
              ) : null}
              {menu.onComment ? (
                <ContextMenuItem onSelect={() => menu.onComment?.(target.nodeId)}>
                  {STR.gameHistory.moveComment}
                </ContextMenuItem>
              ) : null}
              {menu.onEvaluate ? (
                <ContextMenuItem onSelect={() => menu.onEvaluate?.(target.nodeId)}>
                  {STR.gameHistory.moveEvaluate}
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

      
      {nav ? <div className="shrink-0 border-t border-border bg-surface p-1.5">{nav}</div> : null}

      {footer ? (
        
        
        
        
        
        
        <div className="mt-auto flex min-h-0 shrink-0 basis-2/5 flex-col overflow-hidden border-t border-border bg-surface p-1.5">
          {footer}
        </div>
      ) : null}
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
      {box}
    </div>
  );
});
