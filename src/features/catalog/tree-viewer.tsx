import { useCallback, useMemo, useState, type ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import type { SolutionNode, SolutionTree } from '@/api/session';
import type { Side } from '@/features/board/chess-utils';
import { play, turnOf } from '@/features/board/chess-utils';
import { useBoardFlip } from '@/features/board/use-board-flip';
import { BoardLayout } from '@/features/board/board-layout';
import { GameHistory, type GameStep } from '@/features/board/game-history';
import { useHistoryKeyboard } from '@/features/board/use-history-keyboard';
import { InteractiveBoard } from '@/features/board/interactive-board';
import { useBoardPrefs } from '@/features/board-prefs/use-board-prefs';
import { useBoardLook } from '@/features/board-prefs/use-board-look';
import { cn } from '@/lib/cn';
import { STR } from '@/ui/strings';




interface HistMove extends GameStep {
  node: SolutionNode;
  index: number;
}


export interface TreeViewerState {
  fen: string;
  
  history: HistMove[];
  
  options: SolutionNode[];
  
  lastIndex: number;
  canGoBack: boolean;
  
  canNext: boolean;
  goBack: () => void;
  goTo: (node: SolutionNode) => void;
  jumpTo: (index: number) => void;
  reset: () => void;
  
  toNext: () => void;
  
  toEnd: () => void;
}


function fenAfterPath(startFen: string, path: SolutionNode[]): string {
  let fen = startFen;
  for (const node of path) {
    const next = play(fen, node.uciMove);
    if (!next) break;
    fen = next.fen;
  }
  return fen;
}


const MAX_LINE_PLIES = 600;


export function useTreeViewer(tree: SolutionTree, startFen: string): TreeViewerState {
  const [path, setPath] = useState<SolutionNode[]>([]);

  const currentNode = path.length > 0 ? path[path.length - 1] : null;
  const options = currentNode?.children?.length
    ? currentNode.children
    : path.length === 0
      ? tree.rootChildren
      : [];

  
  const mainNext = options[0];

  const fen = useMemo(() => fenAfterPath(startFen, path), [startFen, path]);

  const history = useMemo<HistMove[]>(() => {
    let turn: Side = turnOf(startFen);
    return path.map((node, index) => {
      const move: HistMove = {
        san: node.san ?? node.uciMove,
        color: turn,
        node,
        index,
      };
      turn = turn === 'w' ? 'b' : 'w';
      return move;
    });
  }, [path, startFen]);

  const goTo = useCallback((node: SolutionNode) => {
    setPath((prev) => [...prev, node]);
  }, []);

  const goBack = useCallback(() => {
    setPath((prev) => prev.slice(0, -1));
  }, []);

  const jumpTo = useCallback((index: number) => {
    setPath((prev) => prev.slice(0, index + 1));
  }, []);

  const reset = useCallback(() => setPath([]), []);

  const toNext = useCallback(() => {
    if (mainNext) setPath((prev) => [...prev, mainNext]);
  }, [mainNext]);

  
  const toEnd = useCallback(() => {
    setPath((prev) => {
      const next = [...prev];
      let step: SolutionNode | undefined = mainNext;
      while (step && next.length < MAX_LINE_PLIES) {
        next.push(step);
        step = step.children?.[0];
      }
      return next.length === prev.length ? prev : next;
    });
  }, [mainNext]);

  
  useHistoryKeyboard({ toStart: reset, toPrev: goBack, toNext, toEnd });

  return {
    fen,
    history,
    options,
    lastIndex: path.length - 1,
    canGoBack: path.length > 0,
    canNext: mainNext !== undefined,
    goBack,
    goTo,
    jumpTo,
    reset,
    toNext,
    toEnd,
  };
}


function TreeViewerHeader({
  title,
  description,
  back,
}: {
  title: string;
  description?: string | null;
  
  back?: ReactNode;
}) {
  return (
    <div className="flex max-w-xl flex-col gap-2">
      {back}
      <h1 className="text-[17px] leading-tight font-semibold tracking-[-0.01em] text-ink">
        {title}
      </h1>
      {description ? <p className="text-[13px] text-ink-2">{description}</p> : null}
    </div>
  );
}


function TreeViewerBody({
  header,
  state,
  onExit,
}: {
  
  header?: ReactNode;
  state: TreeViewerState;
  
  onExit?: () => void;
}) {
  const { prefs } = useBoardPrefs();
  const look = useBoardLook();
  
  const flip = useBoardFlip();
  const main = state.options[0];
  const alternatives = state.options.slice(1);

  return (
    <BoardLayout
      header={header}
      turn={turnOf(state.fen)}
      flip={flip}
      board={
        <InteractiveBoard
          fen={state.fen}
          orientation={flip.flipped ? 'black' : 'white'}
          look={look}
          showNotation={prefs.showNotation}
        />
      }
      panel={
        <>
          <GameHistory
            steps={state.history}
            current={state.lastIndex}
            onJump={state.jumpTo}
            canPrev={state.canGoBack}
            canNext={state.canNext}
            onStart={state.reset}
            onPrev={state.goBack}
            onNext={state.toNext}
            onEnd={state.toEnd}
          />

          <div className="flex flex-col gap-1.5 border-t border-border pt-3">
            {main ? (
              <p className="text-[13px] font-medium text-ink-3">{STR.treeViewer.variantsTitle}</p>
            ) : null}

            {!main ? (
              <p className="text-xs text-ink-2">{STR.treeViewer.atEnd}</p>
            ) : (
              <div className="flex flex-col gap-1.5">
                <button
                  type="button"
                  onClick={() => state.goTo(main)}
                  className={cn(
                    'flex items-center justify-between gap-2 rounded-md border px-3 py-1.5 text-left text-sm font-medium transition-colors',
                    'border-accent/40 bg-accent/10 text-ink hover:bg-accent/15',
                  )}
                >
                  <span>{main.san ?? main.uciMove}</span>
                  <span className="text-[11px] font-semibold text-accent">
                    {STR.treeViewer.mainBadge}
                  </span>
                </button>
                {alternatives.map((alt) => (
                  <button
                    key={alt.id}
                    type="button"
                    onClick={() => state.goTo(alt)}
                    className="rounded-md border border-border bg-surface-2 px-3 py-1.5 text-left text-sm text-ink-2 transition-colors hover:border-border-strong hover:text-ink"
                  >
                    {alt.san ?? alt.uciMove}
                  </button>
                ))}
              </div>
            )}
          </div>

          {onExit ? (
            <div className="flex items-center gap-2 border-t border-border pt-3">
              <Button variant="ghost" size="sm" type="button" onClick={onExit}>
                {STR.treeViewer.toList}
              </Button>
            </div>
          ) : null}
        </>
      }
    />
  );
}


export function TreeViewer({
  title,
  description,
  tree,
  startFen,
  onExit,
  back,
}: {
  title: string;
  description?: string | null;
  tree: SolutionTree;
  startFen: string;
  onExit?: () => void;
  
  back?: ReactNode;
}) {
  const state = useTreeViewer(tree, startFen);
  return (
    <Card className="w-full">
      <CardContent className="flex flex-col gap-4 pt-6">
        <TreeViewerBody
          state={state}
          onExit={onExit}
          header={<TreeViewerHeader title={title} description={description} back={back} />}
        />
      </CardContent>
    </Card>
  );
}
