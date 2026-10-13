import { useCallback, useMemo, useState } from 'react';
import { STR } from '@/ui/strings';
import {
  EVAL_MODE_STORAGE_KEY,
  EVAL_SLIDER_PA,
  type EvalAnswerMode,
} from '@/features/drills/constants';
import {
  clampEvalPa,
  evalCategoryOfWhitePa,
  formatEvalPa,
  parseEvalInput,
} from '@/features/drills/utils/eval';
import { evalCategoryDisplay, evalCategoryLabel } from '@/features/drills/utils/eval-label';


export interface EvalAnswerControl {
  mode: EvalAnswerMode;
  selectMode: (mode: EvalAnswerMode) => void;
  
  pa: number;
  sliderPa: number;
  text: string;
  
  setPa: (pa: number) => void;
  
  setText: (text: string) => void;
  
  valueLabel: string;
  
  inputError: string | null;
  
  locked: boolean;
  
  submit: () => void;
  canSubmit: boolean;
  
  value: number | null;
}


function readMode(): EvalAnswerMode {
  try {
    return localStorage.getItem(EVAL_MODE_STORAGE_KEY) === 'slider' ? 'slider' : 'buttons';
  } catch {
    return 'buttons';
  }
}


export function useEvalAnswer({
  sideToMove,
  answeredPa,
  onPickValue,
}: {
  sideToMove: 'w' | 'b';
  
  answeredPa: number | null;
  onPickValue: (pa: number) => void;
}): EvalAnswerControl {
  const [mode, setMode] = useState<EvalAnswerMode>(readMode);
  const [pa, setPaState] = useState(answeredPa ?? 0);
  const [text, setTextState] = useState(() => formatEvalPa(answeredPa ?? 0));

  const locked = answeredPa !== null;
  const shownPa = answeredPa ?? pa;
  const shownText = locked ? formatEvalPa(shownPa) : text;

  const selectMode = useCallback((next: EvalAnswerMode) => {
    setMode(next);
    try {
      localStorage.setItem(EVAL_MODE_STORAGE_KEY, next);
    } catch {
      
    }
  }, []);

  
  const setPa = useCallback((next: number) => {
    setPaState(next);
    setTextState(formatEvalPa(next));
  }, []);

  const setText = useCallback((next: string) => setTextState(next), []);

  const parsed = useMemo(() => parseEvalInput(shownText), [shownText]);
  const inputError =
    !locked && shownText.trim() !== '' && parsed === null ? STR.drills.evalInputInvalid : null;

  const valueLabel = useMemo(() => {
    const category = evalCategoryOfWhitePa(shownPa, sideToMove);
    const shown = evalCategoryDisplay(category, sideToMove);
    return `${formatEvalPa(shownPa)} · ${shown.symbol} ${evalCategoryLabel(category, sideToMove)}`;
  }, [shownPa, sideToMove]);

  const submit = useCallback(() => {
    if (locked || parsed === null) return;
    onPickValue(clampEvalPa(parsed));
  }, [locked, onPickValue, parsed]);

  return {
    mode,
    selectMode,
    pa: shownPa,
    sliderPa: Math.max(EVAL_SLIDER_PA.min, Math.min(EVAL_SLIDER_PA.max, shownPa)),
    text: shownText,
    setPa,
    setText,
    valueLabel,
    inputError,
    locked,
    submit,
    canSubmit: !locked && parsed !== null,
    value: parsed,
  };
}
