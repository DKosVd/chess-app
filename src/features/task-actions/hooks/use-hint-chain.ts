import { useCallback, useEffect, useMemo, useState } from 'react';


export type HintStepId = 'highlight' | 'words' | 'move';

export interface HintChainHandlers {
  
  onHighlight?: () => void;
  
  onWords?: () => void;
  
  onMove?: () => void;
}

interface HintStep {
  id: HintStepId;
  use: () => void;
}


export function useHintChain({ onHighlight, onWords, onMove }: HintChainHandlers) {
  const steps = useMemo<HintStep[]>(() => {
    const list: HintStep[] = [];
    if (onHighlight) list.push({ id: 'highlight', use: onHighlight });
    if (onWords) list.push({ id: 'words', use: onWords });
    if (onMove) list.push({ id: 'move', use: onMove });
    return list;
  }, [onHighlight, onMove, onWords]);

  const signature = steps.map((step) => step.id).join(',');
  const [taken, setTaken] = useState(0);

  useEffect(() => {
    setTaken(0);
  }, [signature]);

  const take = useCallback(() => {
    const step = steps[taken];
    if (!step) return;
    step.use();
    setTaken((current) => current + 1);
  }, [steps, taken]);

  return { current: steps[taken] ?? null, take };
}
