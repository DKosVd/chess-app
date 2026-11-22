import { useCallback, useState } from 'react';


export interface TaskDialog {
  taskId: string | null;
  openTask: (positionId: string) => void;
  closeTask: () => void;
}


export function useTaskDialog(): TaskDialog {
  const [taskId, setTaskId] = useState<string | null>(null);

  return {
    taskId,
    openTask: useCallback((positionId: string) => setTaskId(positionId), []),
    closeTask: useCallback(() => setTaskId(null), []),
  };
}
