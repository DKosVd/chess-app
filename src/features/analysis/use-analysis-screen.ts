import { useCallback, useMemo, useState } from 'react';
import { useLocation, useSearch } from 'wouter';
import type { BoardArrow } from '@/features/board/interactive-board';
import { BOARD_THEMES } from '@/features/board-prefs/constants';
import { useBoardPrefs } from '@/features/board-prefs/use-board-prefs';
import { treeFromPgnNodes, treeToPgn, type ParsedPgn } from '@/lib/pgn';
import type { MoveQualityBand } from '@/lib/move-quality';
import { fenHref, pgnHref, readInitialPosition, type AnalysisInitial } from './constants';
import { useAnalysisArrows } from './use-analysis-arrows';
import { useAnalysisEngine, type AnalysisEngine } from './use-analysis-engine';
import { useAnalysisGame, type AnalysisGame } from './use-analysis-game';
import { useAnalysisKeyboard } from './use-analysis-keyboard';
import { useAnalysisMoveQuality } from './use-move-quality';
import { useAnalysisPosition, type AnalysisPosition } from './use-analysis-position';


export interface AnalysisBoardView {
  orientation: 'white' | 'black';
  lightSquare: string;
  darkSquare: string;
  showNotation: boolean;
  
  arrows: BoardArrow[];
}


export interface AnalysisScreen {
  board: AnalysisBoardView;
  game: AnalysisGame;
  position: AnalysisPosition;
  engine: AnalysisEngine;
  
  quality: Map<string, MoveQualityBand | null>;
}


export function useAnalysisScreen(): AnalysisScreen {
  const search = useSearch();
  const [, navigate] = useLocation();
  const { prefs } = useBoardPrefs();
  const theme = BOARD_THEMES[prefs.themeId];

  
  
  const [initial] = useState<AnalysisInitial>(() => readInitialPosition(search));
  const game = useAnalysisGame(initial.tree, initial.currentId);
  const { loadPosition, loadTree, rootFen, nodes, tree } = game;

  const loadFen = useCallback(
    (fen: string) => {
      loadPosition(fen);
      
      navigate(fenHref(fen), { replace: true });
    },
    [loadPosition, navigate],
  );

  const loadPgn = useCallback(
    (line: ParsedPgn) => {
      
      const nextTree = treeFromPgnNodes(line.startFen, line.nodes);
      loadTree(nextTree);
      
      navigate(pgnHref(treeToPgn(nextTree)), { replace: true });
    },
    [loadTree, navigate],
  );

  
  const pgn = useMemo(() => treeToPgn(tree), [tree]);
  const shareHref = nodes.length > 0 ? pgnHref(pgn) : fenHref(rootFen);

  
  const syncShareUrl = useCallback((): string => {
    navigate(shareHref, { replace: true });
    return new URL(shareHref, window.location.origin).toString();
  }, [navigate, shareHref]);

  const position = useAnalysisPosition({
    fen: rootFen,
    pgn,
    onLoadFen: loadFen,
    onLoadLine: loadPgn,
    onCopyLink: syncShareUrl,
  });
  const engine = useAnalysisEngine(game.fen);
  const arrows = useAnalysisArrows(engine.evaluation);
  const quality = useAnalysisMoveQuality(nodes);
  useAnalysisKeyboard(game);

  return {
    board: {
      orientation: prefs.boardOrientation,
      lightSquare: theme.light,
      darkSquare: theme.dark,
      showNotation: prefs.showNotation,
      arrows,
    },
    game,
    position,
    engine,
    quality,
  };
}
