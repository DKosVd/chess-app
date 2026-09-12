import { useCallback, useMemo, useState } from 'react';
import { useLocation, useSearch } from 'wouter';
import type { BoardArrow } from '@/features/board/interactive-board';
import { BOARD_THEMES } from '@/features/board-prefs/constants';
import { useBoardPrefs } from '@/features/board-prefs/use-board-prefs';
import { lineToPgn, type ParsedPgn } from '@/lib/pgn';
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
  const game = useAnalysisGame(initial.startFen, initial.moves);
  const { loadPosition, loadLine, rootFen, nodes, path } = game;

  const loadFen = useCallback(
    (fen: string) => {
      loadPosition(fen);
      
      navigate(fenHref(fen), { replace: true });
    },
    [loadPosition, navigate],
  );

  const loadPgn = useCallback(
    (line: ParsedPgn) => {
      loadLine(line.startFen, line.moves);
      
      navigate(pgnHref(lineToPgn(line.startFen, line.sans)), { replace: true });
    },
    [loadLine, navigate],
  );

  
  const pgn = useMemo(
    () =>
      lineToPgn(
        rootFen,
        path.map((node) => node.san).filter((san): san is string => san !== null),
      ),
    [rootFen, path],
  );
  const shareHref = path.length > 1 ? pgnHref(pgn) : fenHref(rootFen);

  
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
