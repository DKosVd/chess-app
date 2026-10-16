import { useState } from 'react';


export interface RunSummaryDialog {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function useRunSummaryDialog(): RunSummaryDialog {
  const [open, setOpen] = useState(true);
  return { open, onOpenChange: setOpen };
}
