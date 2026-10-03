import { useCallback, useState } from 'react';
import { setupFromFen, type PositionSetup } from '@/lib/board-setup';
import { STR } from '@/ui/strings';


export interface FenField {
  
  value: string;
  
  error: string | null;
  onValueChange: (text: string) => void;
  
  onApply: () => void;
  
  onBlurOnly: () => void;
  
  onReset: () => void;
}

export function useFenField({
  fen,
  onLoad,
}: {
  
  fen: string;
  
  onLoad: (setup: PositionSetup) => void;
}): FenField {
  const [draft, setDraft] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const onReset = useCallback(() => {
    setDraft(null);
    setError(null);
  }, []);

  const onValueChange = useCallback((text: string) => {
    setDraft(text);
    
    setError(null);
  }, []);

  const onApply = useCallback(() => {
    
    if (draft === null) return;
    
    if (draft.trim() === '') {
      onReset();
      return;
    }
    const setup = setupFromFen(draft);
    if (!setup) {
      setError(STR.editor.fenInvalid);
      return;
    }
    onLoad(setup);
    
    onReset();
  }, [draft, onLoad, onReset]);

  
  const onBlurOnly = useCallback(() => {
    if (draft === null || draft.trim() === '') return;
    const setup = setupFromFen(draft);
    if (!setup) return;
    onLoad(setup);
    onReset();
  }, [draft, onLoad, onReset]);

  return { value: draft ?? fen, error, onValueChange, onApply, onBlurOnly, onReset };
}
