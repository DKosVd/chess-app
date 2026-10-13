import {
  ENGINE_DEFAULT_THREADS,
  ENGINE_STOP_GRACE_MS,
  type EngineBuild,
  type EngineBuildId,
  type EngineNet,
} from '@/features/engine/constants';
import {
  clampThreads,
  detectEngineEnvironment,
  engineOverrideFromLocation,
  fallbackBuild,
  resolveEngineBuild,
  threadChips,
  type EngineEnvironment,
} from '@/features/engine/utils/engine-build';
import { engineNetChoice, rememberEngineNet } from '@/features/engine/utils/engine-choice';
import { VERDICT_POLICY } from '@/features/engine/utils/policy';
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

let workerBuildId: EngineBuildId | null = null;

let buildMemo: EngineBuild | null = null;
let environmentMemo: EngineEnvironment | null = null;

const buildListeners = new Set<() => void>();


export function subscribeEngineBuild(listener: () => void): () => void {
  buildListeners.add(listener);
  return () => {
    buildListeners.delete(listener);
  };
}


function setActiveBuild(build: EngineBuild): void {
  buildMemo = build;
  for (const listener of buildListeners) listener();
}

let active: { onLine: (line: string) => void; onFail: (error: EngineError) => void } | null = null;

let searchTail: Promise<void> = Promise.resolve();

let activeCancel: (() => void) | null = null;


function environment(): EngineEnvironment {
  environmentMemo ??= detectEngineEnvironment();
  return environmentMemo;
}


export function activeEngineBuild(): EngineBuild {
  if (buildMemo === null) {
    
    const search = typeof location === 'undefined' ? '' : location.search;
    const override = engineOverrideFromLocation(search);
    buildMemo = resolveEngineBuild(environment(), override ?? engineNetChoice());
    
    
    if (override !== null) rememberEngineNet(buildMemo.net);
  }
  return buildMemo;
}


export function selectEngineNet(net: EngineNet): void {
  rememberEngineNet(net);
  setActiveBuild(resolveEngineBuild(environment(), net));
}


export function engineBuildSnapshot(): EngineBuildId {
  return activeEngineBuild().id;
}


export function engineThreads(
  requested?: number,
  build: EngineBuild = activeEngineBuild(),
): number {
  return clampThreads(requested, environment(), build);
}


export function engineThreadChips(): number[] {
  return threadChips(environment());
}


function fallbackToWorkingBuild(build: EngineBuild): boolean {
  const next = fallbackBuild(environment(), build);
  if (next === null) return false;
  setActiveBuild(next);
  return true;
}


function teardownWorker(): void {
  try {
    worker?.terminate();
  } catch {
    
  }
  worker = null;
  workerReady = null;
  workerBuildId = null;
}


function resetWorker(error: EngineError): void {
  const current = active;
  active = null;
  teardownWorker();
  current?.onFail(error);
}


export function isEngineSupported(): boolean {
  return typeof window !== 'undefined' && typeof Worker === 'function';
}


function spawnWorker(build: EngineBuild): Promise<Worker> {
  return (async () => {
    const w = new Worker(build.url);
    let gotUciOk = false;
    
    let rejectStart: (error: EngineError) => void = () => undefined;
    const timer = window.setTimeout(() => {
      try {
        w.terminate();
      } catch {
        
      }
      rejectStart(new EngineError('Движок не ответил на старте'));
    }, build.startTimeoutMs);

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
    return w;
  })();
}


async function ensureWorker(): Promise<Worker> {
  if (!isEngineSupported()) throw new EngineUnsupportedError();
  const build = activeEngineBuild();
  if (worker && workerBuildId === build.id) return worker;
  if (workerReady && workerBuildId === build.id) return workerReady;

  teardownWorker();
  workerBuildId = build.id;
  const started = spawnWorker(build);
  workerReady = started;

  try {
    worker = await started;
    return worker;
  } catch (error) {
    if (workerReady === started) workerReady = null;
    
    if (workerBuildId !== build.id) return ensureWorker();
    
    
    if (!fallbackToWorkingBuild(build)) throw error;
    return ensureWorker();
  }
}

export interface AnalyzeOptions {
  fen: string;
  
  limit?: EngineLimit;
  
  multiPv?: number;
  
  threads?: number;
  
  options?: Record<string, string | number>;
  
  safetyTimeoutMs?: number;
  
  onProgress?: (evaluation: EngineEval) => void;
}

export interface EngineHandle {
  promise: Promise<EngineEval>;
  
  cancel: () => void;
}


export function analyzePosition({
  fen,
  limit = VERDICT_POLICY.limit,
  multiPv = 1,
  threads,
  options,
  safetyTimeoutMs: safetyOverride,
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

      const timeout = window.setTimeout(() => cancel(), safetyTimeoutMs(safeLimit, safetyOverride));
      active = { onLine: onMessage, onFail };
      
      
      const build = activeEngineBuild();
      const safeThreads = clampThreads(threads ?? ENGINE_DEFAULT_THREADS, environment(), build);
      
      
      w.postMessage(setOptionCommand('MultiPV', safeMultiPv));
      for (const [name, value] of extraOptions) w.postMessage(setOptionCommand(name, value));
      
      
      if (build.threads) w.postMessage(setOptionCommand('Threads', safeThreads));
      w.postMessage(positionCommand(fen));
      w.postMessage(goCommand(safeLimit));
    });
  })()
    
    
    
    .catch((error: unknown) => {
      
      
      
      if (!worker && error instanceof EngineError) {
        resetWorker(error);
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
