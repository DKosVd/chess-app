import {
  ENGINE_DEPTH,
  ENGINE_MAX_DEPTH,
  ENGINE_STOP_GRACE_MS,
  ENGINE_TIMEOUT_MS,
  ENGINE_WORKER_URL,
} from '@/features/engine/constants';


export type EngineScore = { kind: 'cp'; value: number } | { kind: 'mate'; value: number };


export interface EngineEval {
  score: EngineScore | null;
  
  depth: number;
  
  pv: string[];
  
  complete: boolean;
}

export class EngineError extends Error {}
export class EngineUnsupportedError extends EngineError {}

let worker: Worker | null = null;
let workerReady: Promise<Worker> | null = null;

let active: { onLine: (line: string) => void; onFail: (error: EngineError) => void } | null = null;


function resetWorker(error: EngineError): void {
  const current = active;
  active = null;
  try {
    worker?.terminate();
  } catch {
    
  }
  worker = null;
  workerReady = null;
  current?.onFail(error);
}


export function isEngineSupported(): boolean {
  return typeof window !== 'undefined' && typeof Worker === 'function';
}


function ensureWorker(): Promise<Worker> {
  if (worker) return Promise.resolve(worker);
  if (!isEngineSupported()) return Promise.reject(new EngineUnsupportedError());
  if (!workerReady) {
    workerReady = (async () => {
      const w = new Worker(ENGINE_WORKER_URL);
      let gotUciOk = false;
      const timer = window.setTimeout(() => w.terminate(), ENGINE_TIMEOUT_MS);
      await new Promise<void>((resolve, reject) => {
        const fail = () => {
          window.clearTimeout(timer);
          reject(new EngineError('Ошибка worker движка'));
        };
        w.addEventListener('message', (e) => {
          const line = String(e.data);
          if (!gotUciOk && line === 'uciok') {
            gotUciOk = true;
            window.clearTimeout(timer);
            resolve();
          }
          active?.onLine(line);
        });
        w.addEventListener('error', fail);
        w.addEventListener('messageerror', fail);
        w.postMessage('uci');
      });
      worker = w;
      return w;
    })().catch((err) => {
      workerReady = null;
      throw err;
    });
  }
  return workerReady;
}

function parseInfoLine(line: string): { depth: number; score: EngineScore | null; pv: string[] } {
  const depthMatch = line.match(/ depth (\d+)/);
  const mateMatch = line.match(/ score mate (-?\d+)/);
  const cpMatch = line.match(/ score cp (-?\d+)/);
  const pvMatch = line.match(/ pv (.+)$/);
  let score: EngineScore | null = null;
  if (mateMatch) {
    score = { kind: 'mate', value: Number(mateMatch[1]) };
  } else if (cpMatch) {
    score = { kind: 'cp', value: Number(cpMatch[1]) };
  }
  return {
    depth: depthMatch ? Number(depthMatch[1]) : 0,
    score,
    pv: pvMatch ? pvMatch[1].trim().split(/\s+/) : [],
  };
}

export interface AnalyzeOptions {
  fen: string;
  
  depth?: number;
  
  onProgress?: (evaluation: EngineEval) => void;
}

export interface EngineHandle {
  promise: Promise<EngineEval>;
  
  cancel: () => void;
}


export function analyzePosition({
  fen,
  depth = ENGINE_DEPTH,
  onProgress,
}: AnalyzeOptions): EngineHandle {
  const safeDepth = Math.min(Math.max(1, depth), ENGINE_MAX_DEPTH);
  
  let stopped = false;
  
  const holder: { arm: (() => void) | null } = { arm: null };

  const cancel = (): void => {
    stopped = true;
    holder.arm?.();
    worker?.postMessage('stop');
  };

  const promise = (async () => {
    const w = await ensureWorker();
    return new Promise<EngineEval>((resolve, reject) => {
      let best: EngineEval = { score: null, depth: 0, pv: [], complete: false };

      const detach = () => {
        if (active?.onLine === onMessage) active = null;
        window.clearTimeout(timeout);
        window.clearTimeout(graceTimer);
      };

      const onMessage = (line: string) => {
        if (line.startsWith('bestmove')) {
          detach();
          resolve({ ...best, complete: !stopped });
          return;
        }
        const info = parseInfoLine(line);
        if (info.depth > best.depth) {
          best = { score: info.score, depth: info.depth, pv: info.pv, complete: false };
          onProgress?.(best);
        }
      };

      
      const onFail = (error: EngineError) => {
        detach();
        reject(error);
      };

      
      let graceTimer = 0;
      const armWatchdog = () => {
        if (graceTimer !== 0) return;
        graceTimer = window.setTimeout(() => {
          resetWorker(new EngineError('Движок не отвечает — перезапускаю'));
        }, ENGINE_STOP_GRACE_MS);
      };
      holder.arm = armWatchdog;

      const timeout = window.setTimeout(() => cancel(), ENGINE_TIMEOUT_MS);
      active = { onLine: onMessage, onFail };
      w.postMessage(`position fen ${fen}`);
      w.postMessage(`go depth ${safeDepth}`);
    }).catch((error: unknown) => {
      
      if (!worker && !(error instanceof EngineUnsupportedError)) {
        resetWorker(error instanceof EngineError ? error : new EngineError('Движок недоступен'));
      }
      throw error;
    });
  })();

  return {
    promise,
    cancel,
  };
}
