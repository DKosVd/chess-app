import { useCallback, useState } from 'react';
import { useSearch } from 'wouter';
import type { DrillColor, DrillFilter, DrillKind, DrillMode, DrillResult } from '@/api/drills';
import {
  IMPLEMENTED_DRILL_MODES,
  canStorm,
  hasDrillFilter,
  normalizeDrillFamily,
  normalizeDrillFen,
  normalizeDrillOpening,
  normalizeDrillPlayer,
  parseDrillFilter,
  parseDrillMode,
  parseDrillPgn,
} from '@/features/drills/constants';
import type { OpeningSuggestion } from '@/features/drills/utils/opening-suggestions';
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
  
  const [openingDraft, setOpeningDraftState] = useState(initial.family ?? initial.opening ?? '');
  const [family, setFamily] = useState<string | undefined>(initial.family);
  const [opening, setOpening] = useState<string | undefined>(initial.opening);
  
  const [playerDraft, setPlayerDraft] = useState(initial.player ?? '');
  const [player, setPlayer] = useState(initial.player ?? '');
  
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

  
  const setOpeningDraft = useCallback((value: string) => {
    setOpeningDraftState(value);
    setFamily(undefined);
    setOpening(undefined);
  }, []);

  
  const chooseOpening = useCallback((suggestion: OpeningSuggestion) => {
    setOpeningDraftState(suggestion.name);
    if (suggestion.kind === 'family') {
      setFamily(suggestion.name);
      setOpening(undefined);
      return;
    }
    setOpening(suggestion.name);
    setFamily(undefined);
  }, []);

  
  const clearOpening = useCallback(() => {
    setOpeningDraftState('');
    setFamily(undefined);
    setOpening(undefined);
  }, []);

  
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
    family: normalizeDrillFamily(family),
    opening: normalizeDrillOpening(opening),
    player: normalizeDrillPlayer(player),
    result,
    
    fen: normalizeDrillFen(fenDraft),
    color,
  };

  const clearFilter = useCallback(() => {
    setOpeningDraftState('');
    setFamily(undefined);
    setOpening(undefined);
    setPlayerDraft('');
    setPlayer('');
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
    openingDraft,
    setOpeningDraft,
    chooseOpening,
    clearOpening,
    
    openingChosen: Boolean(family ?? opening),
    playerDraft,
    setPlayerDraft,
    player,
    setPlayer,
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
