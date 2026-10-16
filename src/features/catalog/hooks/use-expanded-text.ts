import { useCallback, useState } from 'react';


export interface ExpandedText {
  expanded: boolean;
  toggle: () => void;
}

export function useExpandedText(): ExpandedText {
  const [expanded, setExpanded] = useState(false);
  const toggle = useCallback(() => setExpanded((value) => !value), []);
  return { expanded, toggle };
}
