import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useSearch } from 'wouter';
import { oppositeOrientation } from '@/features/board/utils/chess-utils';
import type { BoardArrow } from '@/features/board/components/interactive-board';
import { useBoardFlip, type BoardFlipState } from '@/features/board/hooks/use-board-flip';
import { useBoardLook } from '@/features/board-prefs/hooks/use-board-look';
import { useBoardPrefs } from '@/features/board-prefs/hooks/use-board-prefs';
import { useHistoryKeyboard } from '@/features/board/hooks/use-history-keyboard';
import { treeFromPgnNodes, treeToPgn, type ParsedPgn } from '@/lib/pgn';
import type { MoveQualityBand } from '@/lib/move-quality';
import { ROUTES } from '@/routes';
import { STR } from '@/ui/strings';
import {
  fenHref,
  hasShareParams,
  pgnHref,
  readInitialPosition,
  readOrientationParam,
  type AnalysisInitial,
} from '@/features/analysis/constants';
import {
  markupDrawnArrows,
  markupMarks,
  markupOfDrawn,
} from '@/features/board/utils/markup-styles';
import type { BoardSurfaceMarkup } from '@/features/board/components/interactive-board';
import type { CSSProperties } from 'react';
import { useAnalysisArrows } from './use-analysis-arrows';
import { useAnalysisEngine, type AnalysisEngine } from './use-analysis-engine';
import { useAnalysisGame, type AnalysisGame } from './use-analysis-game';
import { useAnalysisMoveQuality } from './use-move-quality';
import { useAnalysisPosition, type AnalysisPosition } from './use-analysis-position';


const NO_ARROWS: BoardArrow[] = [];


export interface AnalysisBoardView {
  orientation: 'white' | 'black';
  
  look: ReturnType<typeof useBoardLook>;
  showNotation: boolean;
  
  arrows: BoardArrow[];
  
  squareStyles: Record<string, CSSProperties>;
  
  surfaceMarkup: BoardSurfaceMarkup;
  
  arrowsOn: boolean;
  
  flip: BoardFlipState;
}


export interface AnalysisScreen {
  board: AnalysisBoardView;
  game: AnalysisGame;
  position: AnalysisPosition;
  engine: AnalysisEngine;
  
  quality: Map<string, MoveQualityBand | null>;
  
  pgn: string;
  
  linkError: string | null;
}


export function useAnalysisScreen(): AnalysisScreen {
  const search = useSearch();
  const [, navigate] = useLocation();
  const { prefs } = useBoardPrefs();
  const look = useBoardLook();

  
  
  const [initial] = useState<AnalysisInitial>(() => readInitialPosition(search));
  const game = useAnalysisGame(initial.tree, initial.currentId);
  const { loadPosition, loadTree, rootFen, nodes, tree } = game;

  
  
  
  
  const flip = useBoardFlip(
    readOrientationParam(search) !== null &&
      readOrientationParam(search) !== prefs.boardOrientation,
  );

  
  
  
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
  
  const markup = game.tree.nodes.get(game.currentId)?.markup;
  const boardArrows = arrows;
  
  
  const boardSquareStyles = game.input.squareStyles;
  const surfaceMarkup = useMemo<BoardSurfaceMarkup>(
    () => ({
      arrows: markupDrawnArrows(markup),
      squares: markupMarks(markup),
      
      key: game.currentId,
      onChangeArrows: (next) => {
        const current = game.tree.nodes.get(game.currentId)?.markup;
        game.setMarkupAt(game.currentId, markupOfDrawn(next, markupMarks(current)));
      },
      onChangeSquares: (next) => {
        const current = game.tree.nodes.get(game.currentId)?.markup;
        game.setMarkupAt(game.currentId, markupOfDrawn(markupDrawnArrows(current), next));
      },
    }),
    [game, markup],
  );
  const quality = useAnalysisMoveQuality(nodes, engine.policy);
  useHistoryKeyboard(game);

  return {
    board: {
      orientation: flip.flipped
        ? oppositeOrientation(prefs.boardOrientation)
        : prefs.boardOrientation,
      look,
      showNotation: prefs.showNotation,
      arrows: boardArrows,
      squareStyles: boardSquareStyles,
      surfaceMarkup,
      arrowsOn: engine.settings.showArrows,
      flip,
    },
    game,
    position,
    engine,
    quality,
    pgn,
    
    linkError: initial.broken ? STR.analysisBoard.linkBroken : null,
  };
}
