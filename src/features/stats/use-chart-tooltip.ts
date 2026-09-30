import { useState } from 'react';


export interface ChartTooltip {
  
  activeIndex: number | null;
  
  show: (index: number) => void;
  
  hide: () => void;
  
  isActive: (index: number) => boolean;
}

export function useChartTooltip(): ChartTooltip {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  return {
    activeIndex,
    show: setActiveIndex,
    hide: () => setActiveIndex(null),
    isActive: (index: number) => index === activeIndex,
  };
}
