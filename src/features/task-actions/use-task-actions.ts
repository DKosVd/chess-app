import { useCallback, useRef, useState } from 'react';

export interface TaskActionsState {
  
  exiting: boolean;
  
  requestExit: () => void;
  
  cancelExit: () => void;
  
  confirmExit: () => void;
  
  onExitDialogChange: (open: boolean) => void;
}


export function useTaskActions(onExit: () => void): TaskActionsState {
  const [exiting, setExiting] = useState(false);
  const exitRef = useRef(onExit);
  exitRef.current = onExit;

  const requestExit = useCallback(() => setExiting(true), []);
  const cancelExit = useCallback(() => setExiting(false), []);
  const onExitDialogChange = useCallback((open: boolean) => setExiting(open), []);
  const confirmExit = useCallback(() => {
    
    setExiting(false);
    exitRef.current();
  }, []);

  return { exiting, requestExit, cancelExit, confirmExit, onExitDialogChange };
}
