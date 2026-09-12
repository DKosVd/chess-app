import { useCallback, useState } from 'react';
import { useLocation, useSearch } from 'wouter';
import { normalizeFen } from '@/features/board/chess-utils';
import { BOARD_THEMES } from '@/features/board-prefs/constants';
import { useBoardPrefs } from '@/features/board-prefs/use-board-prefs';
import { ANALYSIS_START_FEN, analysisHref, readFenParam } from './constants';
import { useAnalysisGame, type AnalysisGame } from './use-analysis-game';
import { useAnalysisKeyboard } from './use-analysis-keyboard';
import { useAnalysisPosition, type AnalysisPosition } from './use-analysis-position';


export interface AnalysisBoardView {
  orientation: 'white' | 'black';
  lightSquare: string;
  darkSquare: string;
  showNotation: boolean;
}


export interface AnalysisScreen {
  board: AnalysisBoardView;
  game: AnalysisGame;
  position: AnalysisPosition;
}


export function useAnalysisScreen(): AnalysisScreen {
  const search = useSearch();
  const [, navigate] = useLocation();
  const { prefs } = useBoardPrefs();
  const theme = BOARD_THEMES[prefs.themeId];

  
  
  const [rootFen, setRootFen] = useState<string>(() => {
    const fromUrl = readFenParam(search);
    return (fromUrl ? normalizeFen(fromUrl) : null) ?? ANALYSIS_START_FEN;
  });

  const loadFen = useCallback(
    (fen: string) => {
      setRootFen(fen);
      
      navigate(analysisHref(fen), { replace: true });
    },
    [navigate],
  );

  const game = useAnalysisGame(rootFen);
  const position = useAnalysisPosition({ fen: rootFen, onLoad: loadFen });
  useAnalysisKeyboard(game);

  return {
    board: {
      orientation: prefs.boardOrientation,
      lightSquare: theme.light,
      darkSquare: theme.dark,
      showNotation: prefs.showNotation,
    },
    game,
    position,
  };
}
