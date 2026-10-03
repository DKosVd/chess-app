import { useEffect } from 'react';


export function useEditorShortcuts({
  undo,
  redo,
  canUndo,
  canRedo,
}: {
  
  undo: () => void;
  
  redo: () => void;
  
  canUndo: boolean;
  
  canRedo: boolean;
}): void {
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      
      if (!event.metaKey && !event.ctrlKey) return;
      
      if (isTypingTarget(event.target)) return;

      const key = event.key.toLowerCase();
      
      
      const isRedo =
        (key === 'y' && event.ctrlKey && !event.metaKey) || (key === 'z' && event.shiftKey);
      const isUndo = key === 'z' && !event.shiftKey;
      if (!isRedo && !isUndo) return;
      
      if (isRedo ? !canRedo : !canUndo) return;

      event.preventDefault();
      if (isRedo) redo();
      else undo();
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [canRedo, canUndo, redo, undo]);
}


function isTypingTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';
}
