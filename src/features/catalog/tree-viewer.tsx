import { useCallback, useMemo, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import type { SolutionNode, SolutionTree } from '@/api/session';
import type { Side } from '@/features/board/chess-utils';
import { play, turnOf } from '@/features/board/chess-utils';
import { InteractiveBoard } from '@/features/board/interactive-board';
import { BOARD_THEMES } from '@/features/board-prefs/constants';
import { useBoardPrefs } from '@/features/board-prefs/use-board-prefs';
import { cn } from '@/lib/cn';
import { STR } from '@/ui/strings';




interface HistMove {
  san: string;
  color: Side;
  node: SolutionNode;
  index: number;
}


export interface TreeViewerState {
  fen: string;
  
  history: HistMove[];
  
  options: SolutionNode[];
  
  lastIndex: number;
  canGoBack: boolean;
  goBack: () => void;
  goTo: (node: SolutionNode) => void;
  jumpTo: (index: number) => void;
  reset: () => void;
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


export function useTreeViewer(tree: SolutionTree, startFen: string): TreeViewerState {
  const [path, setPath] = useState<SolutionNode[]>([]);

  const currentNode = path.length > 0 ? path[path.length - 1] : null;
  const options = currentNode?.children?.length
    ? currentNode.children
    : path.length === 0
      ? tree.rootChildren
      : [];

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

  return {
    fen,
    history,
    options,
    lastIndex: path.length - 1,
    canGoBack: path.length > 0,
    goBack,
    goTo,
    jumpTo,
    reset,
  };
}


function TreeViewerHeader({ title, description }: { title: string; description?: string | null }) {
  return (
    <div className="flex max-w-xl flex-col gap-1">
      <p className="font-mono text-xs tracking-[0.18em] text-ink-faint uppercase">
        {STR.treeViewer.kicker}
      </p>
      <h3 className="text-lg font-semibold tracking-tight text-ink">{title}</h3>
      {description ? <p className="text-sm text-ink-muted">{description}</p> : null}
    </div>
  );
}


function TreeHistory({
  history,
  lastIndex,
  onJump,
}: {
  history: HistMove[];
  lastIndex: number;
  onJump: (index: number) => void;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <p className="text-xs font-semibold tracking-wide text-ink-faint uppercase">
        {STR.treeViewer.movesTitle}
      </p>
      {history.length === 0 ? (
        <p className="text-xs text-ink-faint">{STR.treeViewer.atStart}</p>
      ) : (
        <ol className="flex flex-wrap gap-1">
          {history.map((move) => {
            const isLast = move.index === lastIndex;
            return (
              <li key={move.index}>
                <button
                  type="button"
                  onClick={() => onJump(move.index)}
                  aria-current={isLast ? 'step' : undefined}
                  className={cn(
                    'inline-flex items-center gap-1.5 rounded-md border px-2 py-1 font-mono text-xs transition-colors',
                    isLast
                      ? 'border-primary/50 bg-primary/15 text-ink'
                      : 'border-border bg-surface-2/40 text-ink-muted hover:border-border-strong hover:text-ink',
                  )}
                >
                  <span
                    aria-hidden
                    className={cn(
                      'h-2 w-2 rounded-full border',
                      move.color === 'w'
                        ? 'border-ink-muted bg-surface'
                        : 'border-ink-muted bg-ink-muted',
                    )}
                  />
                  {move.san}
                </button>
              </li>
            );
          })}
        </ol>
      )}
    </div>
  );
}


function TreeViewerBody({
  state,
  onExit,
}: {
  state: TreeViewerState;
  onExit: () => void;
}) {
  const { prefs } = useBoardPrefs();
  const theme = BOARD_THEMES[prefs.themeId];
  const main = state.options[0];
  const alternatives = state.options.slice(1);

  return (
    <div className="flex flex-col items-start gap-4 lg:flex-row">
      <InteractiveBoard
        fen={state.fen}
        orientation={prefs.boardOrientation}
        lightSquare={theme.light}
        darkSquare={theme.dark}
        showNotation={prefs.showNotation}
      />

      <div className="flex w-full flex-col gap-3 lg:w-80">
        <TreeHistory history={state.history} lastIndex={state.lastIndex} onJump={state.jumpTo} />

        <div className="flex flex-col gap-1.5 border-t border-border pt-3">
          {main ? (
            <p className="text-xs font-semibold tracking-wide text-ink-faint uppercase">
              {STR.treeViewer.variantsTitle}
            </p>
          ) : null}

          {!main ? (
            <p className="text-xs text-ink-muted">{STR.treeViewer.atEnd}</p>
          ) : (
            <div className="flex flex-col gap-1.5">
              <button
                type="button"
                onClick={() => state.goTo(main)}
                className={cn(
                  'flex items-center justify-between gap-2 rounded-md border px-3 py-1.5 text-left text-sm font-medium transition-colors',
                  'border-primary/40 bg-primary/10 text-ink hover:bg-primary/15',
                )}
              >
                <span>{main.san ?? main.uciMove}</span>
                <span className="text-[10px] font-normal tracking-wide text-primary uppercase">
                  {STR.treeViewer.mainBadge}
                </span>
              </button>
              {alternatives.map((alt) => (
                <button
                  key={alt.id}
                  type="button"
                  onClick={() => state.goTo(alt)}
                  className="rounded-md border border-border-strong bg-surface-2/60 px-3 py-1.5 text-left text-sm text-ink-muted transition-colors hover:border-border hover:text-ink"
                >
                  {alt.san ?? alt.uciMove}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="flex items-center gap-2 border-t border-border pt-3">
          <Button
            variant="outline"
            size="sm"
            type="button"
            disabled={!state.canGoBack}
            onClick={state.goBack}
          >
            ← {STR.treeViewer.back}
          </Button>
          <Button
            variant="ghost"
            size="sm"
            type="button"
            onClick={state.reset}
            disabled={!state.canGoBack}
          >
            {STR.treeViewer.atStart}
          </Button>
          <Button
            variant="ghost"
            size="sm"
            type="button"
            onClick={onExit}
            className="ml-auto"
          >
            {STR.treeViewer.toList}
          </Button>
        </div>
      </div>
    </div>
  );
}


export function TreeViewer({
  title,
  description,
  tree,
  startFen,
  onExit,
}: {
  title: string;
  description?: string | null;
  tree: SolutionTree;
  startFen: string;
  onExit: () => void;
}) {
  const state = useTreeViewer(tree, startFen);
  return (
    <Card className="w-full">
      <CardContent className="flex flex-col gap-4 pt-6">
        <TreeViewerHeader title={title} description={description} />
        <TreeViewerBody state={state} onExit={onExit} />
      </CardContent>
    </Card>
  );
}
