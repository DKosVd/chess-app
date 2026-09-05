import {
  ENGINE_DEPTH,
  ENGINE_MAX_DEPTH,
  ENGINE_SCRIPT_URL,
  ENGINE_TIMEOUT_MS,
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

interface StockfishEngine {
  addMessageListener: (listener: (line: string) => void) => void;
  postMessage: (command: string) => void;
}

type StockfishFactory = () => Promise<StockfishEngine>;

let engine: StockfishEngine | null = null;
let engineLoading: Promise<StockfishEngine> | null = null;

let activeHandler: ((line: string) => void) | null = null;


export function isEngineSupported(): boolean {
  return (
    typeof window !== 'undefined' &&
    window.crossOriginIsolated === true &&
    typeof SharedArrayBuffer === 'function' &&
    typeof Atomics === 'object'
  );
}

function loadScript(src: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = src;
    script.onload = () => resolve();
    script.onerror = () => reject(new EngineError(`Не удалось загрузить движок: ${src}`));
    document.head.appendChild(script);
  });
}

function initEngine(sf: StockfishEngine): Promise<void> {
  return new Promise((resolve, reject) => {
    const timer = window.setTimeout(
      () => reject(new EngineError('Движок не ответил (isready)')),
      5000,
    );
    sf.addMessageListener((line) => {
      if (line === 'readyok') {
        window.clearTimeout(timer);
        resolve();
      }
    });
    sf.postMessage('uci');
    sf.postMessage('isready');
  });
}

async function ensureEngine(): Promise<StockfishEngine> {
  if (engine) return engine;
  if (!isEngineSupported()) throw new EngineUnsupportedError();
  if (!engineLoading) {
    engineLoading = (async () => {
      const win = window as unknown as { Stockfish?: StockfishFactory };
      await loadScript(ENGINE_SCRIPT_URL);
      const factory = win.Stockfish;
      if (typeof factory !== 'function') {
        throw new EngineError('Фабрика Stockfish не найдена');
      }
      const sf = await factory();
      sf.addMessageListener((line) => activeHandler?.(line));
      await initEngine(sf);
      engine = sf;
      return sf;
    })().catch((err) => {
      engineLoading = null;
      throw err;
    });
  }
  return engineLoading;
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
    const sf = await ensureEngine();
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

      const timeout = window.setTimeout(() => sf.postMessage('stop'), ENGINE_TIMEOUT_MS);
      activeHandler = onMessage;
      sf.postMessage(`position fen ${fen}`);
      sf.postMessage(`go depth ${safeDepth}`);
    });
  })();

  return {
    promise,
    cancel: () => {
      if (engine) engine.postMessage('stop');
    },
  };
}
