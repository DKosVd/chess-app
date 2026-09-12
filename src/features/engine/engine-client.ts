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

export interface AnalyzeOptions {
  fen: string;
  
  limit?: EngineLimit;
  
  multiPv?: number;
  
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
  onProgress,
}: AnalyzeOptions): EngineHandle {
  const safeLimit = clampLimit(limit);
  const safeMultiPv = clampMultiPv(multiPv);
  
  
  const safeFen = fen.replace(/[\r\n]+/g, ' ').trim();
  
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
          resolve(uciLinesToEval(collected, !stopped));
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

      const timeout = window.setTimeout(() => cancel(), safetyTimeoutMs(safeLimit));
      active = { onLine: onMessage, onFail };
      
      
      w.postMessage(setOptionCommand('MultiPV', safeMultiPv));
      w.postMessage(`position fen ${safeFen}`);
      w.postMessage(goCommand(safeLimit));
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
