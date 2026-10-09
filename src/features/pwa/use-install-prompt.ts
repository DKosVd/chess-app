import { useEffect, useState } from 'react';




interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}


function isStandalone(): boolean {
  if (typeof window === 'undefined') return false;
  const media = window.matchMedia?.('(display-mode: standalone)');
  
  const iosStandalone = (window.navigator as { standalone?: boolean }).standalone === true;
  return Boolean(media?.matches) || iosStandalone;
}

export interface InstallPrompt {
  
  canInstall: boolean;
  install: () => void;
}

export function useInstallPrompt(): InstallPrompt {
  const [deferred, setDeferred] = useState<BeforeInstallPromptEvent | null>(null);
  const [installed, setInstalled] = useState(isStandalone);

  useEffect(() => {
    const onPrompt = (event: Event) => {
      
      event.preventDefault();
      setDeferred(event as BeforeInstallPromptEvent);
    };
    const onInstalled = () => {
      setInstalled(true);
      setDeferred(null);
    };

    window.addEventListener('beforeinstallprompt', onPrompt);
    window.addEventListener('appinstalled', onInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', onPrompt);
      window.removeEventListener('appinstalled', onInstalled);
    };
  }, []);

  const install = () => {
    if (!deferred) return;
    
    const event = deferred;
    setDeferred(null);
    void event.prompt().then(() => event.userChoice);
  };

  return { canInstall: deferred !== null && !installed, install };
}
