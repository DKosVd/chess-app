import { useCallback, useMemo, useState } from 'react';
import { useSearch } from 'wouter';
import { readPgnParam } from '@/features/analysis/constants';
import type { PgnErrorId } from '@/lib/pgn';
import { STR } from '@/ui/strings';
import { importReviewGame, importReviewParam, type ReviewGame } from './review-game';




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
  
  game: ReviewGame | null;
  
  error: string | null;
  
  meta: string | null;
  
  notices: string[];
  
  anotherOpen: boolean;
  toggleAnother: () => void;
}

export function useGameReviewImport(): GameReviewImport {
  const search = useSearch();
  
  
  const [initial] = useState(() => importReviewParam(readPgnParam(search)));
  const [pgnText, setPgnText] = useState(initial?.text ?? '');
  const [game, setGame] = useState<ReviewGame | null>(initial?.game ?? null);
  const [error, setError] = useState<string | null>(
    initial?.error ? PGN_ERRORS[initial.error] : null,
  );
  const [anotherOpen, setAnotherOpen] = useState(false);

  const load = useCallback(
    (value?: string) => {
      const attempt = importReviewGame(value ?? pgnText);
      if (!attempt.game) {
        
        setError(PGN_ERRORS[attempt.error ?? 'invalid']);
        return;
      }
      setGame(attempt.game);
      setError(null);
      
      setAnotherOpen(false);
    },
    [pgnText],
  );

  const toggleAnother = useCallback(() => setAnotherOpen((open) => !open), []);

  const meta = useMemo(() => (game ? gameMeta(game) : null), [game]);
  const notices = useMemo(() => (game ? gameNotices(game) : []), [game]);

  return { pgnText, setPgnText, load, game, error, meta, notices, anotherOpen, toggleAnother };
}
