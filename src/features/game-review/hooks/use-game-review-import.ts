import { useCallback, useMemo, useState } from 'react';
import { useSearch } from 'wouter';
import { readPgnParam } from '@/features/analysis/constants';
import type { PgnErrorId } from '@/lib/pgn';
import { STR } from '@/ui/strings';
import {
  importReviewGame,
  importReviewParam,
  type ReviewGame,
} from '@/features/game-review/utils/review-game';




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
  setPgnText: (value: string) => void;
  
  load: (value?: string) => void;
  
  analyze: (value?: string) => void;
  
  analyzeIntent: boolean;
  
  loadCount: number;
  
  game: ReviewGame | null;
  
  error: string | null;
  
  meta: string | null;
  
  notices: string[];
  
  partyOpen: boolean;
  toggleParty: () => void;
}

export function useGameReviewImport(): GameReviewImport {
  const search = useSearch();
  
  
  const [initial] = useState(() => importReviewParam(readPgnParam(search)));
  const [pgnText, setPgnText] = useState(initial?.text ?? '');
  const [game, setGame] = useState<ReviewGame | null>(initial?.game ?? null);
  const [error, setError] = useState<string | null>(
    initial?.error ? PGN_ERRORS[initial.error] : null,
  );
  
  const [partyOpen, setPartyOpen] = useState(() => initial?.game == null);
  const [analyzeIntent, setAnalyzeIntent] = useState(false);
  const [loadCount, setLoadCount] = useState(0);

  const load = useCallback(
    (value?: string): boolean => {
      const attempt = importReviewGame(value ?? pgnText);
      if (!attempt.game) {
        
        setError(PGN_ERRORS[attempt.error ?? 'invalid']);
        return false;
      }
      setGame(attempt.game);
      setError(null);
      setLoadCount((count) => count + 1);
      
      setPartyOpen(false);
      return true;
    },
    [pgnText],
  );

  
  
  const analyze = useCallback(
    (value?: string) => {
      const loaded = load(value);
      setAnalyzeIntent(loaded);
    },
    [load],
  );

  const toggleParty = useCallback(() => setPartyOpen((open) => !open), []);

  const meta = useMemo(() => (game ? gameMeta(game) : null), [game]);
  const notices = useMemo(() => (game ? gameNotices(game) : []), [game]);

  return {
    pgnText,
    setPgnText,
    load,
    analyze,
    analyzeIntent,
    loadCount,
    game,
    error,
    meta,
    notices,
    partyOpen,
    toggleParty,
  };
}
