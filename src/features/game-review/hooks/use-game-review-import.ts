import { useCallback, useMemo, useState } from 'react';
import { useSearch } from 'wouter';
import { readPgnParam } from '@/features/analysis/constants';
import type { PgnErrorId } from '@/lib/pgn';
import { STR } from '@/ui/strings';
import { readAnalysisIdParam } from '@/features/game-review/constants';
import {
  importReviewGame,
  importReviewParam,
  pgnSnippet,
  type ReviewGame,
} from '@/features/game-review/utils/review-game';
import { isEngineSupported } from '@/features/engine/utils/engine-client';
import { DEFAULT_DEPTH, type AnalysisDepth } from '@/features/game-review/utils/depth';




const PGN_ERRORS: Record<PgnErrorId, string> = {
  empty: STR.gameReview.emptyInput,
  invalid: STR.gameReview.invalidPgn,
  invalidFen: STR.gameReview.invalidFen,
  illegalMove: STR.gameReview.illegalMove,
};


function gameMeta(game: ReviewGame): string | null {
  const white = game.headers.White?.trim();
  const black = game.headers.Black?.trim();
  const result = game.headers.Result?.trim();
  
  const knownResult = result && result !== '*' && result !== '?' ? result : null;
  const players = white && black ? `${white} — ${black}` : null;
  if (players && knownResult) return `${players} · ${knownResult}`;
  return players ?? knownResult ?? null;
}


function gameNotices(game: ReviewGame): string[] {
  const notices: string[] = [];
  if (game.games > 1) notices.push(STR.gameReview.multipleGames);
  if (game.hasVariations) notices.push(STR.gameReview.variationsDropped);
  return notices;
}

export interface GameReviewImport {
  
  pgnText: string;
  
  savedId: string | null;
  setPgnText: (value: string) => void;
  
  load: (value?: string) => void;
  
  analyze: (value: string, depth: AnalysisDepth) => boolean;
  
  startDepth: AnalysisDepth | null;
  
  loadCount: number;
  
  game: ReviewGame | null;
  
  error: string | null;
  
  meta: string | null;
  
  notices: string[];
  
  setupOpen: boolean;
  openSetup: () => void;
  closeSetup: () => void;
  
  setupDepth: AnalysisDepth;
  selectSetupDepth: (depth: AnalysisDepth) => void;
  
  engineReady: boolean;
}

export function useGameReviewImport(): GameReviewImport {
  const search = useSearch();
  
  
  const [initial] = useState(() => importReviewParam(readPgnParam(search)));
  
  const savedId = readAnalysisIdParam(search);
  const [pgnText, setPgnText] = useState(initial?.text ?? '');
  
  const [loadedText, setLoadedText] = useState(initial?.text ?? '');
  const [game, setGame] = useState<ReviewGame | null>(initial?.game ?? null);
  const [error, setError] = useState<string | null>(
    initial?.error ? PGN_ERRORS[initial.error] : null,
  );
  
  const [setupOpen, setSetupOpen] = useState(() => initial?.game == null && savedId === null);
  const [startDepth, setStartDepth] = useState<AnalysisDepth | null>(null);
  const [loadCount, setLoadCount] = useState(0);

  const load = useCallback(
    (value?: string): boolean => {
      const attempt = importReviewGame(value ?? pgnText);
      if (!attempt.game) {
        
        setError(PGN_ERRORS[attempt.error ?? 'invalid']);
        return false;
      }
      setGame(attempt.game);
      setLoadedText(attempt.text);
      setError(null);
      setLoadCount((count) => count + 1);
      return true;
    },
    [pgnText],
  );

  
  const analyze = useCallback(
    (value: string, depth: AnalysisDepth): boolean => {
      if (!load(value)) return false;
      setStartDepth(depth);
      setSetupOpen(false);
      return true;
    },
    [load],
  );

  const openSetup = useCallback(() => setSetupOpen(true), []);
  const closeSetup = useCallback(() => setSetupOpen(false), []);
  
  
  const [setupDepth, setSetupDepth] = useState<AnalysisDepth>(DEFAULT_DEPTH);
  const selectSetupDepth = useCallback((next: AnalysisDepth) => setSetupDepth(next), []);
  
  const engineReady = useMemo(() => isEngineSupported(), []);

  
  const meta = useMemo(
    () => (game ? (gameMeta(game) ?? pgnSnippet(loadedText)) : null),
    [game, loadedText],
  );
  const notices = useMemo(() => (game ? gameNotices(game) : []), [game]);

  return {
    pgnText,
    savedId,
    setPgnText,
    load,
    analyze,
    startDepth,
    loadCount,
    game,
    error,
    meta,
    notices,
    setupOpen,
    openSetup,
    closeSetup,
    setupDepth,
    selectSetupDepth,
    engineReady,
  };
}
