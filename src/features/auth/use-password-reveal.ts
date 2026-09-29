import { useState } from 'react';
import { STR } from '@/ui/strings';


export interface PasswordReveal {
  
  inputType: 'password' | 'text';
  
  revealed: boolean;
  toggle: () => void;
  
  toggleLabel: string;
}


export function usePasswordReveal(): PasswordReveal {
  const [revealed, setRevealed] = useState(false);

  return {
    inputType: revealed ? 'text' : 'password',
    revealed,
    toggle: () => setRevealed((value) => !value),
    toggleLabel: revealed ? STR.auth.hidePassword : STR.auth.showPassword,
  };
}
