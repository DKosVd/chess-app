


export interface SwUpdateSource {
  
  controller: unknown;
  addEventListener(type: 'controllerchange', listener: () => void): void;
}


export function watchSwUpdates(source: SwUpdateSource, reload: () => void): void {
  const hadController = source.controller !== null;
  let reloaded = false;
  source.addEventListener('controllerchange', () => {
    if (!hadController || reloaded) return;
    reloaded = true;
    reload();
  });
}


export function watchSwUpdatesInBrowser(): void {
  if (!('serviceWorker' in navigator)) return;
  watchSwUpdates(navigator.serviceWorker, () => window.location.reload());
}
