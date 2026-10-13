import { useEffect, useSyncExternalStore } from 'react';
import { onlineManager } from '@tanstack/react-query';
import { isOnline, setBrowserOnline, subscribeConnection } from '@/lib/connection';
import { probeConnection } from '@/features/pwa/utils/probe-connection';


const PROBE_INTERVAL_MS = 30_000;


export { PROBE_INTERVAL_MS as PROBE_INTERVAL };


export function useOnline(): boolean {
  const online = useSyncExternalStore(subscribeConnection, isOnline, isOnline);

  useEffect(() => {
    
    const apply = () => {
      setBrowserOnline(typeof navigator === 'undefined' ? true : navigator.onLine !== false);
      onlineManager.setOnline(isOnline());
    };
    const onChange = () => apply();

    window.addEventListener('online', onChange);
    window.addEventListener('offline', onChange);
    window.addEventListener('focus', onChange);
    window.addEventListener('pageshow', onChange);
    document.addEventListener('visibilitychange', onChange);
    
    apply();
    return () => {
      window.removeEventListener('online', onChange);
      window.removeEventListener('offline', onChange);
      window.removeEventListener('focus', onChange);
      window.removeEventListener('pageshow', onChange);
      document.removeEventListener('visibilitychange', onChange);
    };
  }, []);

  
  useEffect(() => {
    if (online) return;
    void probeConnection();
    const timer = window.setInterval(() => void probeConnection(), PROBE_INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [online]);

  return online;
}
