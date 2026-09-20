import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useSearch } from 'wouter';
import { oppositeOrientation } from '@/features/board/chess-utils';
import type { BoardArrow } from '@/features/board/interactive-board';
import { BOARD_THEMES } from '@/features/board-prefs/constants';
import { useBoardPrefs } from '@/features/board-prefs/use-board-prefs';
import { treeFromPgnNodes, treeToPgn, type ParsedPgn } from '@/lib/pgn';
import type { MoveQualityBand } from '@/lib/move-quality';
import { ROUTES } from '@/routes';
import {
  fenHref,
  hasShareParams,
  pgnHref,
  readInitialPosition,
  type AnalysisInitial,
} from './constants';
import { useAnalysisArrows } from './use-analysis-arrows';
import { useAnalysisEngine, type AnalysisEngine } from './use-analysis-engine';
import { useAnalysisGame, type AnalysisGame } from './use-analysis-game';
import { useAnalysisKeyboard } from './use-analysis-keyboard';
import { useAnalysisMoveQuality } from './use-move-quality';
import { useAnalysisPosition, type AnalysisPosition } from './use-analysis-position';


const NO_ARROWS: BoardArrow[] = [];


export interface AnalysisBoardView {
  orientation: 'white' | 'black';
  lightSquare: string;
  darkSquare: string;
  showNotation: boolean;
  
  arrows: BoardArrow[];
  
  arrowsOn: boolean;
  
  isFlipped: boolean;
  
  flip: () => void;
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

  
  const [flipped, setFlipped] = useState(false);
  const flip = useCallback(() => setFlipped((value) => !value), []);

  
  
  
  const cleanedOnce = useRef(false);
  useEffect(() => {
    if (cleanedOnce.current) return;
    cleanedOnce.current = true;
    if (hasShareParams(search)) navigate(ROUTES.analysis, { replace: true });
  }, [search, navigate]);

  const loadFen = useCallback(
    (fen: string) => {
      loadPosition(fen);
    },
    [loadPosition],
  );

  const loadPgn = useCallback(
    (line: ParsedPgn) => {
      
      loadTree(treeFromPgnNodes(line.startFen, line.nodes));
    },
    [loadTree],
  );

  
  const pgn = useMemo(() => treeToPgn(tree), [tree]);

  
  const buildShareUrl = useCallback((): string => {
    const href = nodes.length > 0 ? pgnHref(pgn) : fenHref(rootFen);
    return new URL(href, window.location.origin).toString();
  }, [nodes.length, pgn, rootFen]);

  const position = useAnalysisPosition({
    
    
    fen: game.fen,
    pgn,
    onLoadFen: loadFen,
    onLoadLine: loadPgn,
    onCopyLink: buildShareUrl,
  });
  const engine = useAnalysisEngine(game.fen);
  const lineArrows = useAnalysisArrows(engine.evaluation);
  
  
  
  const arrows = engine.settings.showArrows ? lineArrows : NO_ARROWS;
  const quality = useAnalysisMoveQuality(nodes, engine.policy);
  useAnalysisKeyboard(game);

  return {
    board: {
      orientation: flipped ? oppositeOrientation(prefs.boardOrientation) : prefs.boardOrientation,
      lightSquare: theme.light,
      darkSquare: theme.dark,
      showNotation: prefs.showNotation,
      arrows,
      arrowsOn: engine.settings.showArrows,
      isFlipped: flipped,
      flip,
    },
    game,
    position,
    engine,
    quality,
  };
}
