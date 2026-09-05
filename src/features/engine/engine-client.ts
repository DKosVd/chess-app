import {
  ENGINE_DEPTH,
  ENGINE_MAX_DEPTH,
  ENGINE_TIMEOUT_MS,
  ENGINE_WORKER_URL,
} from '@/features/engine/constants';


export type EngineScore =
  | { kind: 'cp'; value: number }
  | { kind: 'mate'; value: number };


export interface EngineEval {
  score: EngineScore | null;
  
  depth: number;
  
  pv: string[];
}

export class EngineError extends Error {}
export class EngineUnsupportedError extends EngineError {}

let worker: Worker | null = null;
let workerReady: Promise<Worker> | null = null;

let activeHandler: ((line: string) => void) | null = null;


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
          activeHandler?.(line);
        });
        w.addEventListener('error', fail);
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

function parseInfoLine(
  line: string,
): { depth: number; score: EngineScore | null; pv: string[] } {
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


export function analyzePosition({ fen, depth = ENGINE_DEPTH, onProgress }: AnalyzeOptions): EngineHandle {
  const safeDepth = Math.min(Math.max(1, depth), ENGINE_MAX_DEPTH);

  const promise = (async () => {
    const w = await ensureWorker();
    return new Promise<EngineEval>((resolve) => {
      let best: EngineEval = { score: null, depth: 0, pv: [] };

      const onMessage = (line: string) => {
        if (line.startsWith('bestmove')) {
          if (activeHandler === onMessage) activeHandler = null;
          window.clearTimeout(timeout);
          resolve(best);
          return;
        }
        const info = parseInfoLine(line);
        if (info.depth > best.depth) {
          best = { score: info.score, depth: info.depth, pv: info.pv };
          onProgress?.(best);
        }
      };

      const timeout = window.setTimeout(() => w.postMessage('stop'), ENGINE_TIMEOUT_MS);
      activeHandler = onMessage;
      w.postMessage(`position fen ${fen}`);
      w.postMessage(`go depth ${safeDepth}`);
    });
  })();

  return {
    promise,
    cancel: () => {
      if (worker) worker.postMessage('stop');
    },
  };
}
