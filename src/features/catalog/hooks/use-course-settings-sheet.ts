import { useState } from 'react';


export function useCourseSettingsSheet() {
  const [isOpen, setOpen] = useState(false);
  return {
    isOpen,
    setOpen,
    openSheet: () => setOpen(true),
    closeSheet: () => setOpen(false),
  };
}
