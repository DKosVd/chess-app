

const METRIKA_SCRIPT_SRC = 'https://mc.yandex.ru/metrika/tag.js';


export function parseCounterId(raw: string | undefined): number | null {
  if (!raw || !/^\d+$/u.test(raw.trim())) return null;
  return Number(raw.trim());
}

export const METRIKA_COUNTER_ID = parseCounterId(import.meta.env.VITE_METRIKA_ID);

type YmFunction = ((...args: unknown[]) => void) & { l?: unknown[] };

declare global {
  interface Window {
    ym?: YmFunction;
  }
}


export function loadMetrika(counterId: number): void {
  if (typeof document === 'undefined') return;
  if (document.querySelector(`script[data-metrika="${counterId}"]`)) return;

  const target = window;
  if (target.ym === undefined) {
    const queued: YmFunction = (...args: unknown[]) => {
      queued.l = queued.l ?? [];
      queued.l.push(args);
    };
    target.ym = queued;
  }

  target.ym(counterId, 'init', {
    clickmap: true,
    trackLinks: true,
    accurateTrackBounce: true,
  });

  const script = document.createElement('script');
  script.async = true;
  
  
  
  script.crossOrigin = 'anonymous';
  script.src = METRIKA_SCRIPT_SRC;
  script.dataset.metrika = String(counterId);
  document.head.append(script);
}
