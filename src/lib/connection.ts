

type Listener = () => void;


function browserSays(): boolean {
  return typeof navigator === 'undefined' ? true : navigator.onLine !== false;
}

let browserOnline = browserSays();

let serverAnswered = false;

const listeners = new Set<Listener>();


export function isOnline(): boolean {
  return browserOnline || serverAnswered;
}


export function subscribeConnection(listener: Listener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function notify(): void {
  for (const listener of listeners) listener();
}


export function setBrowserOnline(online: boolean): void {
  if (browserOnline === online) return;
  browserOnline = online;
  notify();
}


export function markReachable(): void {
  if (isOnline()) return;
  serverAnswered = true;
  notify();
}


export function markUnreachable(): void {
  if (!serverAnswered) return;
  serverAnswered = false;
  notify();
}


export function resetConnectionForTests(): void {
  browserOnline = browserSays();
  serverAnswered = false;
  notify();
}
