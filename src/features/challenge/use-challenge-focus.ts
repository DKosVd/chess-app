import { useEffect, useRef } from 'react';


export function useChallengeFocus<T extends HTMLElement>(key: string) {
  const ref = useRef<T>(null);
  const mountedRef = useRef(false);

  useEffect(() => {
    if (!mountedRef.current) {
      mountedRef.current = true;
      return;
    }
    ref.current?.focus();
  }, [key]);

  return ref;
}
