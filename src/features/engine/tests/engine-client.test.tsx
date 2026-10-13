import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { engineBuildOf } from '@/features/engine/utils/engine-build';
import { goCommand, positionCommand, setOptionCommand } from '@/features/engine/utils/uci';



const FEN = '8/8/8/8/8/8/8/K6k w - - 0 1';


class FakeWorker {
  static instances: FakeWorker[] = [];
  
  
  static handshake: boolean | ((url: string) => boolean) = true;

  readonly messages: string[] = [];
  terminated = 0;
  throwOnTerminate = false;
  private listeners: Record<string, ((event: { data?: unknown }) => void)[]> = {};

  constructor(readonly url: string) {
    FakeWorker.instances.push(this);
  }

  addEventListener(type: string, listener: (event: { data?: unknown }) => void): void {
    (this.listeners[type] ??= []).push(listener);
  }

  postMessage(message: string): void {
    this.messages.push(message);
    const answers =
      typeof FakeWorker.handshake === 'function'
        ? FakeWorker.handshake(this.url)
        : FakeWorker.handshake;
    if (message === 'uci' && answers) {
      queueMicrotask(() => this.emit('uciok'));
    }
  }

  terminate(): void {
    if (this.throwOnTerminate) throw new Error('воркер уже мёртв');
    this.terminated += 1;
  }

  
  emit(line: string): void {
    for (const listener of this.listeners.message ?? []) listener({ data: line });
  }

  
  fail(type: 'error' | 'messageerror' = 'error'): void {
    for (const listener of this.listeners[type] ?? []) listener({});
  }

  
  lastGo(): string | undefined {
    return [...this.messages].reverse().find((message) => message.startsWith('go '));
  }
}


async function loadClient() {
  vi.resetModules();
  return import('@/features/engine/utils/engine-client');
}


async function waitForWorker(index = 0): Promise<FakeWorker> {
  await vi.waitFor(() => expect(FakeWorker.instances.length).toBeGreaterThan(index));
  return FakeWorker.instances[index] as FakeWorker;
}


async function waitForGo(worker: FakeWorker): Promise<string> {
  await vi.waitFor(() => expect(worker.lastGo()).toBeDefined());
  return worker.lastGo() as string;
}


function stubEnvironment({ isolated, cores }: { isolated: boolean; cores: number }): void {
  vi.stubGlobal('crossOriginIsolated', isolated);
  Object.defineProperty(navigator, 'hardwareConcurrency', { value: cores, configurable: true });
}

beforeEach(() => {
  FakeWorker.instances = [];
  FakeWorker.handshake = true;
  vi.stubGlobal('Worker', FakeWorker);
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.useRealTimers();
  
  Reflect.deleteProperty(navigator, 'hardwareConcurrency');
  window.history.replaceState(null, '', '/');
});

describe('Движок: транспорт и очередь поисков', () => {
  it('без Worker анализ сразу говорит, что движок не поддерживается', async () => {
    
    vi.stubGlobal('Worker', undefined);
    const client = await loadClient();

    
    await expect(client.analyzePosition({ fen: FEN }).promise).rejects.toBeInstanceOf(
      client.EngineUnsupportedError,
    );
  });

  it('поднимает воркер один раз и ведёт поиск по протоколу UCI', async () => {
    
    const client = await loadClient();
    const progress: string[] = [];

    
    const handle = client.analyzePosition({
      fen: FEN,
      limit: { movetime: 5000 },
      multiPv: 3,
      options: { Hash: 64 },
      onProgress: (evaluation) => progress.push(`${evaluation.depth}/${evaluation.complete}`),
    });

    
    const worker = await waitForWorker();
    expect(FakeWorker.instances).toHaveLength(1);
    
    
    expect(worker.url).toBe(engineBuildOf('lite-single').url);
    expect(await waitForGo(worker)).toBe(goCommand({ movetime: 5000 }));
    expect(worker.messages).toEqual([
      'uci',
      setOptionCommand('MultiPV', 3),
      setOptionCommand('Hash', 64),
      positionCommand(FEN),
      goCommand({ movetime: 5000 }),
    ]);

    
    worker.emit('info depth 10 multipv 1 score cp 30 pv e2e4 e7e5');
    expect(progress).toEqual(['10/false']);

    
    
    worker.emit('readyok');
    worker.emit('info depth 10 multipv 1 score cp 30 pv e2e4 e7e5');
    expect(progress).toEqual(['10/false']);

    worker.emit('bestmove e2e4');

    
    await expect(handle.promise).resolves.toEqual({
      score: { kind: 'cp', value: 30 },
      depth: 10,
      pv: ['e2e4', 'e7e5'],
      lines: [{ multipv: 1, score: { kind: 'cp', value: 30 }, pv: ['e2e4', 'e7e5'] }],
      complete: true,
    });
    expect(worker.terminated).toBe(0);
  });

  it('на изолированной странице берёт многопоточную сборку и передаёт потоки', async () => {
    
    stubEnvironment({ isolated: true, cores: 8 });
    const client = await loadClient();

    
    const handle = client.analyzePosition({ fen: FEN, limit: { movetime: 1000 }, threads: 2 });
    const worker = await waitForWorker();
    await waitForGo(worker);

    
    expect(worker.url).toBe(engineBuildOf('lite-multi').url);
    expect(worker.messages).toEqual([
      'uci',
      setOptionCommand('MultiPV', 1),
      setOptionCommand('Threads', 2),
      positionCommand(FEN),
      goCommand({ movetime: 1000 }),
    ]);

    
    worker.emit('bestmove e2e4');
    await handle.promise;
    
    const verdict = client.analyzePosition({ fen: FEN, limit: { movetime: 500 } });
    await vi.waitFor(() => expect(worker.lastGo()).toBe(goCommand({ movetime: 500 })));

    
    expect(worker.messages).toContain(setOptionCommand('Threads', 1));
    worker.emit('bestmove e2e4');
    await verdict.promise;
  });

  it('в однопоточную сборку потоки не уходят', async () => {
    
    const client = await loadClient();

    
    const handle = client.analyzePosition({ fen: FEN, threads: 4 });
    const worker = await waitForWorker();
    await waitForGo(worker);

    
    expect(worker.url).toBe(engineBuildOf('lite-single').url);
    expect(
      worker.messages.filter((message) => message.startsWith('setoption name Threads')),
    ).toEqual([]);
    worker.emit('bestmove e2e4');
    await handle.promise;
  });

  it('многопоточная сборка не встала — поиск доигрывается на однопоточной', async () => {
    
    vi.useFakeTimers();
    stubEnvironment({ isolated: true, cores: 8 });
    FakeWorker.handshake = (url) => !url.includes('/stockfish-19-lite.js');
    const client = await loadClient();
    
    const notified = vi.fn();
    const unsubscribe = client.subscribeEngineBuild(notified);
    expect(client.engineBuildSnapshot()).toBe('lite-multi');
    const handle = client.analyzePosition({ fen: FEN, threads: 4 });

    
    await vi.advanceTimersByTimeAsync(8000);
    vi.useRealTimers();
    const worker = await waitForWorker(1);
    await waitForGo(worker);

    
    expect(FakeWorker.instances.map((instance) => instance.url)).toEqual([
      engineBuildOf('lite-multi').url,
      engineBuildOf('lite-single').url,
    ]);
    expect(FakeWorker.instances[0]?.terminated).toBe(1);
    expect(worker.messages).not.toContain(setOptionCommand('Threads', 4));
    expect(client.activeEngineBuild().id).toBe('lite-single');
    
    expect(client.engineBuildSnapshot()).toBe('lite-single');
    expect(notified).toHaveBeenCalled();
    unsubscribe();

    
    worker.emit('bestmove e2e4');
    await expect(handle.promise).resolves.toMatchObject({ complete: true });
    const second = client.analyzePosition({ fen: FEN });
    await waitForGo(worker);
    worker.emit('bestmove e2e4');
    await second.promise;
    expect(FakeWorker.instances).toHaveLength(2);
  });

  it('оверрайд из адреса выбирает полную сборку, а не авто-выбор', async () => {
    
    stubEnvironment({ isolated: true, cores: 8 });
    window.history.replaceState(null, '', '/?engine=full');
    const client = await loadClient();

    
    const handle = client.analyzePosition({ fen: FEN });
    const worker = await waitForWorker();
    await waitForGo(worker);

    
    expect(worker.url).toBe(engineBuildOf('full-multi').url);
    expect(client.activeEngineBuild().id).toBe('full-multi');
    worker.emit('bestmove e2e4');
    await handle.promise;
  });

  it('выбранная полная сборка стартует со своим таймаутом и подменяется на lite', async () => {
    
    vi.useFakeTimers();
    stubEnvironment({ isolated: true, cores: 8 });
    
    FakeWorker.handshake = (url) => url.includes('stockfish-19-lite');
    const client = await loadClient();
    client.selectEngineNet('full');
    expect(client.activeEngineBuild().id).toBe('full-multi');
    const handle = client.analyzePosition({ fen: FEN });
    expect((await waitForWorker()).url).toBe(engineBuildOf('full-multi').url);

    
    await vi.advanceTimersByTimeAsync(8000);
    expect(FakeWorker.instances).toHaveLength(1);

    
    await vi.advanceTimersByTimeAsync(52_000);
    vi.useRealTimers();
    const worker = await waitForWorker(1);

    
    expect(worker.url).toBe(engineBuildOf('lite-multi').url);
    expect(client.activeEngineBuild().net).toBe('lite');
    expect(client.engineBuildSnapshot()).toBe('lite-multi');
    worker.emit('bestmove e2e4');
    await expect(handle.promise).resolves.toMatchObject({ complete: true });
  });

  it('переключение сети поднимает воркер другой сборки', async () => {
    
    stubEnvironment({ isolated: false, cores: 4 });
    const client = await loadClient();
    const first = client.analyzePosition({ fen: FEN });
    const lite = await waitForWorker();
    expect(lite.url).toBe(engineBuildOf('lite-single').url);
    await waitForGo(lite);
    lite.emit('bestmove e2e4');
    await first.promise;

    
    client.selectEngineNet('full');
    const second = client.analyzePosition({ fen: FEN, limit: { movetime: 500 } });
    const full = await waitForWorker(1);
    await waitForGo(full);

    
    expect(full.url).toBe(engineBuildOf('full-single').url);
    expect(lite.terminated).toBe(1);
    full.emit('bestmove e2e4');
    await second.promise;
  });

  it('повторный поиск переиспользует воркер: рукопожатие только один раз', async () => {
    
    const client = await loadClient();
    const first = client.analyzePosition({ fen: FEN });
    const worker = await waitForWorker();
    await waitForGo(worker);
    worker.emit('bestmove e2e4');
    await first.promise;

    
    const second = client.analyzePosition({ fen: FEN, limit: { depth: 5 } });
    await vi.waitFor(() => expect(worker.lastGo()).toBe(goCommand({ depth: 5 })));

    
    expect(FakeWorker.instances).toHaveLength(1);
    expect(worker.messages.filter((m) => m === 'uci')).toHaveLength(1);

    worker.emit('info depth 5 score mate 2 pv h1h2');
    worker.emit('bestmove h1h2');
    await expect(second.promise).resolves.toMatchObject({
      score: { kind: 'mate', value: 2 },
      complete: true,
    });
  });

  it('отмена отдаёт неполную оценку, а не ошибку', async () => {
    
    const client = await loadClient();
    const handle = client.analyzePosition({ fen: FEN });
    const worker = await waitForWorker();
    await waitForGo(worker);
    worker.emit('info depth 8 score cp 12 pv e2e4');

    
    handle.cancel();

    
    expect(worker.messages).toContain('stop');
    expect(worker.terminated).toBe(0);

    
    worker.emit('bestmove e2e4');

    
    await expect(handle.promise).resolves.toMatchObject({
      score: { kind: 'cp', value: 12 },
      complete: false,
    });
  });

  it('если после stop движок молчит, воркер гасим и сообщаем об ошибке', async () => {
    
    vi.useFakeTimers();
    const client = await loadClient();
    const handle = client.analyzePosition({ fen: FEN });
    const worker = await waitForWorker();
    await vi.waitFor(() => expect(worker.lastGo()).toBeDefined());

    
    const settled = handle.promise.catch((error: unknown) => error);
    handle.cancel();
    await vi.advanceTimersByTimeAsync(2000);

    
    expect(await settled).toBeInstanceOf(client.EngineError);
    expect(worker.terminated).toBe(1);
  });

  it('движок не ответил на старте — таймаут, а следующий поиск поднимает новый воркер', async () => {
    
    vi.useFakeTimers();
    FakeWorker.handshake = false;
    const client = await loadClient();
    const handle = client.analyzePosition({ fen: FEN });
    const broken = await waitForWorker();

    
    const settled = handle.promise.catch((error: unknown) => error);
    await vi.advanceTimersByTimeAsync(8000);

    
    expect(await settled).toBeInstanceOf(client.EngineError);

    
    expect(broken.terminated).toBe(1);

    
    vi.useRealTimers();
    FakeWorker.handshake = true;
    const retry = client.analyzePosition({ fen: FEN });
    const fresh = await waitForWorker(1);
    await waitForGo(fresh);

    
    fresh.emit('bestmove e2e4');
    await expect(retry.promise).resolves.toMatchObject({ complete: true });
    expect(broken.messages.filter((m) => m.startsWith('go '))).toHaveLength(0);
  });

  it('сбой воркера во время поиска доводится до ошибки страховочным таймаутом', async () => {
    
    vi.useFakeTimers();
    const client = await loadClient();
    const handle = client.analyzePosition({ fen: FEN });
    const worker = await waitForWorker();
    await vi.waitFor(() => expect(worker.lastGo()).toBeDefined());

    
    const settled = handle.promise.catch((error: unknown) => error);
    worker.fail('messageerror');
    
    await vi.advanceTimersByTimeAsync(8000);
    await vi.advanceTimersByTimeAsync(2000);

    
    expect(await settled).toBeInstanceOf(client.EngineError);
    expect(worker.terminated).toBeGreaterThan(0);
  });

  it('отменённый поиск в очереди не стартует вовсе', async () => {
    
    const client = await loadClient();
    const first = client.analyzePosition({ fen: FEN });
    const worker = await waitForWorker();
    await waitForGo(worker);
    const queued = client.analyzePosition({ fen: FEN, limit: { depth: 7 } });

    
    queued.cancel();
    worker.emit('bestmove e2e4');
    await first.promise;

    
    await expect(queued.promise).resolves.toEqual({
      score: null,
      depth: 0,
      pv: [],
      lines: [],
      complete: false,
    });
    expect(worker.messages.filter((message) => message.startsWith('go '))).toHaveLength(1);
  });

  it('отмена во время подъёма воркера не запускает поиск', async () => {
    
    FakeWorker.handshake = false;
    const client = await loadClient();
    const handle = client.analyzePosition({ fen: FEN });
    const worker = await waitForWorker();

    
    handle.cancel();
    worker.emit('uciok');

    
    await expect(handle.promise).resolves.toMatchObject({ score: null, complete: false });
    expect(worker.messages.filter((message) => message.startsWith('go '))).toHaveLength(0);
  });

  it('повторная отмена безвредна, а мёртвый воркер не мешает отчитаться об ошибке', async () => {
    
    vi.useFakeTimers();
    const client = await loadClient();
    const handle = client.analyzePosition({ fen: FEN });
    const worker = await waitForWorker();
    await vi.waitFor(() => expect(worker.lastGo()).toBeDefined());
    worker.throwOnTerminate = true;

    
    const settled = handle.promise.catch((error: unknown) => error);
    handle.cancel();
    handle.cancel();
    await vi.advanceTimersByTimeAsync(2000);

    
    expect(await settled).toBeInstanceOf(client.EngineError);
  });

  it('новый поиск перекрывает прежний и стартует только после его bestmove', async () => {
    
    const client = await loadClient();
    const first = client.analyzePosition({ fen: FEN });
    const worker = await waitForWorker();
    await waitForGo(worker);

    
    const second = client.analyzePosition({ fen: FEN, limit: { depth: 3 } });

    
    await vi.waitFor(() => expect(worker.messages).toContain('stop'));
    expect(worker.messages.filter((m) => m.startsWith('go '))).toHaveLength(1);

    
    worker.emit('bestmove e2e4');
    await expect(first.promise).resolves.toMatchObject({ complete: false });
    await vi.waitFor(() => expect(worker.lastGo()).toBe(goCommand({ depth: 3 })));

    
    expect(worker.terminated).toBe(0);
    worker.emit('bestmove e2e4');
    await expect(second.promise).resolves.toMatchObject({ complete: true });
  });
});
