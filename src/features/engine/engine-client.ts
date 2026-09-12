import {
  ENGINE_DEPTH,
  ENGINE_STOP_GRACE_MS,
  ENGINE_TIMEOUT_MS,
  ENGINE_WORKER_URL,
} from '@/features/engine/constants';
import {
  applyUciInfo,
  clampLimit,
  clampMultiPv,
  createUciLines,
  goCommand,
  parseInfoLine,
  positionCommand,
  safetyTimeoutMs,
  setOptionCommand,
  uciLinesToEval,
  type EngineEval,
  type EngineLimit,
} from './uci';


export type { EngineEval, EngineLine, EngineLimit, EngineScore } from './uci';

export class EngineError extends Error {}
export class EngineUnsupportedError extends EngineError {}

let worker: Worker | null = null;
let workerReady: Promise<Worker> | null = null;

let active: { onLine: (line: string) => void; onFail: (error: EngineError) => void } | null = null;

let searchTail: Promise<void> = Promise.resolve();

let activeCancel: (() => void) | null = null;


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
      
      let rejectStart: (error: EngineError) => void = () => undefined;
      const timer = window.setTimeout(() => {
        try {
          w.terminate();
        } catch {
          
        }
        rejectStart(new EngineError('Движок не ответил на старте'));
      }, ENGINE_TIMEOUT_MS);

      await new Promise<void>((resolve, reject) => {
        rejectStart = (error) => {
          window.clearTimeout(timer);
          reject(error);
        };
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

export interface AnalyzeOptions {
  fen: string;
  
  limit?: EngineLimit;
  
  multiPv?: number;
  
  options?: Record<string, string | number>;
  
  onProgress?: (evaluation: EngineEval) => void;
}

export interface EngineHandle {
  promise: Promise<EngineEval>;
  
  cancel: () => void;
}


export function analyzePosition({
  fen,
  limit = { depth: ENGINE_DEPTH },
  multiPv = 1,
  options,
  onProgress,
}: AnalyzeOptions): EngineHandle {
  const safeLimit = clampLimit(limit);
  const safeMultiPv = clampMultiPv(multiPv);
  
  const extraOptions = Object.entries(options ?? {});
  
  let cancelled = false;
  
  let finished = false;
  
  const holder: { arm: (() => void) | null; stop: (() => void) | null } = {
    arm: null,
    stop: null,
  };
  
  let releaseIdle: () => void = () => undefined;
  const idle = new Promise<void>((resolve) => {
    releaseIdle = resolve;
  });

  const finish = (): void => {
    if (finished) return;
    finished = true;
    releaseIdle();
  };

  const cancel = (): void => {
    if (finished || cancelled) return;
    cancelled = true;
    holder.arm?.();
    holder.stop?.();
  };

  
  
  
  
  const waitForIdle = searchTail;
  searchTail = idle;
  activeCancel?.();
  activeCancel = cancel;

  const promise = (async () => {
    await waitForIdle;
    if (cancelled) {
      return { score: null, depth: 0, pv: [], lines: [], complete: false };
    }

    const w = await ensureWorker();
    
    if (cancelled) {
      return { score: null, depth: 0, pv: [], lines: [], complete: false };
    }
    return new Promise<EngineEval>((resolve, reject) => {
      const collected = createUciLines();
      
      let progressKey = '';

      const detach = () => {
        if (active?.onLine === onMessage) active = null;
        window.clearTimeout(timeout);
        window.clearTimeout(graceTimer);
      };

      const onMessage = (line: string) => {
        if (line.startsWith('bestmove')) {
          detach();
          finish();
          resolve(uciLinesToEval(collected, !cancelled));
          return;
        }
        const info = parseInfoLine(line);
        if (!info) return;
        applyUciInfo(collected, info);
        if (!onProgress) return;
        const snapshot = uciLinesToEval(collected, false);
        
        
        
        const key = `${snapshot.depth}|${snapshot.lines.length}|${snapshot.pv.join(' ')}|${JSON.stringify(snapshot.score)}`;
        if (key === progressKey) return;
        progressKey = key;
        onProgress(snapshot);
      };

      
      const onFail = (error: EngineError) => {
        detach();
        finish();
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
      holder.stop = () => w.postMessage('stop');

      const timeout = window.setTimeout(() => cancel(), safetyTimeoutMs(safeLimit));
      active = { onLine: onMessage, onFail };
      
      
      w.postMessage(setOptionCommand('MultiPV', safeMultiPv));
      for (const [name, value] of extraOptions) w.postMessage(setOptionCommand(name, value));
      w.postMessage(positionCommand(fen));
      w.postMessage(goCommand(safeLimit));
    });
  })()
    
    
    
    .catch((error: unknown) => {
      
      if (!worker && !(error instanceof EngineUnsupportedError)) {
        resetWorker(error instanceof EngineError ? error : new EngineError('Движок недоступен'));
      }
      throw error;
    })
    .finally(() => {
      finish();
      if (activeCancel === cancel) activeCancel = null;
    });

  return {
    promise,
    cancel,
  };
}
