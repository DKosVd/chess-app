import { useCallback, useState } from 'react';
import { useSearch } from 'wouter';
import type { DrillColor, DrillFilter, DrillKind, DrillMode, DrillResult } from '@/api/drills';
import {
  IMPLEMENTED_DRILL_MODES,
  canStorm,
  hasDrillFilter,
  normalizeDrillEco,
  normalizeDrillFen,
  normalizeDrillOpening,
  normalizeDrillOpponent,
  normalizeDrillPlayer,
  normalizeDrillQuery,
  parseDrillFilter,
  parseDrillMode,
  parseDrillPgn,
} from '@/features/drills/constants';
import {
  customDrillItem,
  DEFAULT_CUSTOM_COLOR,
  type CustomGameError,
} from '@/features/drills/utils/custom-game';
import { useModeSettings } from '@/features/drills/utils/drill-settings';


export function useDrillSetup(kind: DrillKind) {
  
  
  const search = useSearch();
  
  
  
  
  const [mode, setMode] = useState<DrillMode>(() => parseDrillMode(kind, search));
  
  const [initial] = useState(() => parseDrillFilter(search));
  const [query, setQuery] = useState(initial.q ?? '');
  const [eco, setEco] = useState(initial.eco ?? '');
  const [opening, setOpening] = useState(initial.opening ?? '');
  
  const [playerDraft, setPlayerDraft] = useState(initial.player ?? '');
  const [player, setPlayer] = useState(initial.player ?? '');
  
  const [opponentDraft, setOpponentDraft] = useState(initial.opponent ?? '');
  const [opponent, setOpponent] = useState(initial.opponent ?? '');
  
  const [result, setResult] = useState<DrillResult | undefined>(initial.result);
  
  const [fenDraft, setFenDraft] = useState(initial.fen ?? '');
  const [fenError, setFenError] = useState(false);
  
  const [color, setColor] = useState<DrillColor | undefined>(initial.color);
  
  const [pgn, setPgnDraft] = useState(() => parseDrillPgn(search));
  
  const [pgnError, setPgnError] = useState<CustomGameError | null>(null);
  const settings = useModeSettings(mode);
  const showModes = canStorm(kind) && IMPLEMENTED_DRILL_MODES.length > 1;

  
  const custom = pgn.trim() !== '';
  
  const side: DrillColor = color ?? DEFAULT_CUSTOM_COLOR;

  
  const setPgn = useCallback((value: string) => {
    setPgnDraft(value);
    setPgnError(null);
  }, []);

  
  const setFen = useCallback((value: string) => {
    setFenDraft(value);
    setFenError(false);
  }, []);

  
  const validateFen = useCallback((): boolean => {
    if (!fenDraft.trim()) return true;
    const ok = normalizeDrillFen(fenDraft) !== undefined;
    setFenError(!ok);
    return ok;
  }, [fenDraft]);

  
  const validatePgn = useCallback((): boolean => {
    if (!custom) return true;
    const result = customDrillItem(pgn, side);
    if (result.ok) return true;
    setPgnError(result.error);
    return false;
  }, [custom, pgn, side]);

  
  const filter: DrillFilter = {
    q: normalizeDrillQuery(query),
    eco: normalizeDrillEco(eco),
    opening: normalizeDrillOpening(opening),
    player: normalizeDrillPlayer(player),
    opponent: normalizeDrillOpponent(opponent),
    result,
    
    fen: normalizeDrillFen(fenDraft),
    color,
  };

  const clearFilter = useCallback(() => {
    setQuery('');
    setEco('');
    setOpening('');
    setPlayerDraft('');
    setPlayer('');
    setOpponentDraft('');
    setOpponent('');
    setResult(undefined);
    setFenDraft('');
    setFenError(false);
    
    setColor(undefined);
  }, []);

  return {
    mode,
    setMode,
    settings,
    showModes,
    color,
    setColor,
    query,
    setQuery,
    eco,
    setEco,
    playerDraft,
    setPlayerDraft,
    player,
    setPlayer,
    opening,
    setOpening,
    opponentDraft,
    setOpponentDraft,
    opponent,
    setOpponent,
    result,
    setResult,
    fenDraft,
    setFen,
    fenError,
    validateFen,
    filter,
    hasFilter: hasDrillFilter(filter),
    clearFilter,
    pgn,
    setPgn,
    pgnError,
    custom,
    side,
    validatePgn,
  };
}
