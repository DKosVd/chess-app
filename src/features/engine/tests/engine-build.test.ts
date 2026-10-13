import { describe, expect, it, vi } from 'vitest';
import {
  ENGINE_BUILDS,
  ENGINE_FILES_VERSION,
  ENGINE_SINGLE_BUILDS,
  type EngineBuild,
  type EngineBuildId,
} from '@/features/engine/constants';
import {
  clampThreads,
  defaultThreads,
  detectEngineEnvironment,
  engineBuildById,
  engineOverrideFromLocation,
  fallbackBuild,
  maxThreads,
  resolveEngineBuild,
  threadChips,
  threadsScale,
  usableCores,
  type EngineEnvironment,
} from '@/features/engine/utils/engine-build';




function env(cores = 8, isolated = true): EngineEnvironment {
  return { crossOriginIsolated: isolated, hardwareConcurrency: cores };
}


function build(id: EngineBuildId): EngineBuild {
  return ENGINE_BUILDS.get(id)!;
}

describe('resolveEngineBuild', () => {
  it('авто-выбор: изолированная страница получает потоки, обычная — нет', () => {
    expect(resolveEngineBuild(env()).id).toBe('lite-multi');
    expect(resolveEngineBuild(env(8, false)).id).toBe('lite-single');
  });

  it('алиасы ссылаются на multi-вариант, а изоляция дорешает остальное', () => {
    expect(resolveEngineBuild(env(), 'lite').id).toBe('lite-multi');
    expect(resolveEngineBuild(env(8, false), 'lite').id).toBe('lite-single');
    expect(resolveEngineBuild(env(), 'full').id).toBe('full-multi');
    expect(resolveEngineBuild(env(8, false), 'full').id).toBe('full-single');
  });

  it('явная однопоточная сборка остаётся однопоточной и на изолированной странице', () => {
    expect(resolveEngineBuild(env(), 'lite-single').id).toBe('lite-single');
    expect(resolveEngineBuild(env(), 'full-single').id).toBe('full-single');
  });

  it('многопоточную сборку без изоляции подменяет парная однопоточная', () => {
    expect(resolveEngineBuild(env(8, false), 'lite-multi').id).toBe('lite-single');
    expect(resolveEngineBuild(env(8, false), 'full-multi').id).toBe('full-single');
  });

  it('на неизолированной странице потоки не выбираются никогда', () => {
    const ids = [...ENGINE_BUILDS.keys()];
    expect(ids.filter((id) => build(id).threads).length).toBeGreaterThan(0);
    for (const id of ids) {
      expect(resolveEngineBuild(env(8, false), id).threads).toBe(false);
    }
  });

  it('неизвестный оверрайд не выбирает ничего — работает авто-выбор', () => {
    expect(resolveEngineBuild(env(), 'bogus').id).toBe('lite-multi');
    expect(resolveEngineBuild(env(8, false), '').id).toBe('lite-single');
  });

  it('унаследованные ключи объекта сборкой не становятся', () => {
    expect(engineBuildById('toString')).toBeNull();
    expect(engineBuildById('__proto__')).toBeNull();
    expect(engineBuildById('lite-multi')).toEqual(build('lite-multi'));
  });

  it('URL воркера всегда берётся из реестра, а не из ссылки', () => {
    const registryUrls = new Set([...ENGINE_BUILDS.values()].map((entry) => entry.url));
    const attacks = [
      'full',
      'lite',
      'full-multi',
      'lite-single',
      '../../evil.js',
      'https://evil.test/stockfish.js',
      'toString',
      '__proto__',
      '',
    ];
    for (const raw of attacks) {
      const override = engineOverrideFromLocation(`?engine=${encodeURIComponent(raw)}`);
      expect(registryUrls.has(resolveEngineBuild(env(), override).url)).toBe(true);
      expect(registryUrls.has(resolveEngineBuild(env(8, false), override).url)).toBe(true);
    }
  });

  it('в реестре только локальные пути (никаких протоколов и protocol-relative URL)', () => {
    for (const entry of ENGINE_BUILDS.values()) {
      expect(entry.url.startsWith('/engines/')).toBe(true);
    }
  });

  it('в адресе сборки есть версия файлов — иначе immutable-кэш не сбросить', () => {
    
    
    for (const entry of ENGINE_BUILDS.values()) {
      expect(entry.url).toContain(`?v=${ENGINE_FILES_VERSION}`);
    }
  });

  it('у каждой сети есть обе сборки, и набор однопоточных выведен из реестра', () => {
    for (const entry of ENGINE_BUILDS.values()) {
      expect(ENGINE_SINGLE_BUILDS.has(entry.id)).toBe(!entry.threads);
      expect(build(`${entry.net}-single`).threads).toBe(false);
      expect(resolveEngineBuild(env(8, false), entry.id).net).toBe(entry.net);
    }
  });

  it('полной сборке дают больше времени на старт, чем lite', () => {
    
    expect(build('full-multi').startTimeoutMs).toBeGreaterThan(build('lite-multi').startTimeoutMs);
    expect(build('full-single').startTimeoutMs).toBe(build('full-multi').startTimeoutMs);
    expect(build('lite-single').startTimeoutMs).toBe(build('lite-multi').startTimeoutMs);
  });
});

describe('фолбэк сборки', () => {
  it('полную сборку понижаем до lite: повтор 94.5 МБ почти наверняка даст то же', () => {
    expect(fallbackBuild(env(8, true), build('full-multi'))?.id).toBe('lite-multi');
    expect(fallbackBuild(env(8, false), build('full-single'))?.id).toBe('lite-single');
  });

  it('многопоточную lite понижаем до однопоточной той же сети', () => {
    expect(fallbackBuild(env(), build('lite-multi'))?.id).toBe('lite-single');
  });

  it('однопоточной lite понижаться некуда — это честная ошибка движка', () => {
    expect(fallbackBuild(env(8, false), build('lite-single'))).toBeNull();
  });
});

describe('engineOverrideFromLocation', () => {
  it('читает алиас и идентификатор, нормализуя регистр и пробелы', () => {
    expect(engineOverrideFromLocation('?engine=full')).toBe('full');
    expect(engineOverrideFromLocation('?engine=FULL')).toBe('full');
    expect(engineOverrideFromLocation('?engine=%20lite-multi%20')).toBe('lite-multi');
    expect(engineOverrideFromLocation('?x=1&engine=full&y=2')).toBe('full');
  });

  it('первое значение параметра — единственное, что читается', () => {
    expect(engineOverrideFromLocation('?engine=full&engine=lite')).toBe('full');
  });

  it('пустое, унаследованное и чужое значение — не выбор сборки', () => {
    expect(engineOverrideFromLocation('')).toBeNull();
    expect(engineOverrideFromLocation('?x=1')).toBeNull();
    expect(engineOverrideFromLocation('?engine=')).toBeNull();
    expect(engineOverrideFromLocation('?engine=%20')).toBeNull();
    expect(engineOverrideFromLocation('?engine=toString')).toBeNull();
    expect(engineOverrideFromLocation('?engine=__proto__')).toBeNull();
    expect(engineOverrideFromLocation('?engine=stockfish.js')).toBeNull();
  });
});

describe('потоки', () => {
  it('однопоточная сборка не предлагает больше одного потока', () => {
    const single = build('lite-single');
    expect(threadsScale(env(), single)).toEqual([1]);
    expect(defaultThreads(env(), single)).toBe(1);
    expect(clampThreads(4, env(), single)).toBe(1);
  });

  it('чипы для UI обрезаны по железу, потолок — 8, но не по сборке', () => {
    
    expect(threadChips(env(8))).toEqual([1, 2, 4, 8]);
    expect(threadChips(env(2))).toEqual([1, 2]);
    expect(threadChips(env(1))).toEqual([1]);
    expect(maxThreads(env(16))).toBe(8);
    expect(maxThreads(env(4))).toBe(4);
    expect(threadsScale(env(8), build('lite-multi'))).toEqual(threadChips(env(8)));
  });

  it('дефолт не отнимает у интерфейса последнее ядро', () => {
    const multi = build('lite-multi');
    expect(defaultThreads(env(8), multi)).toBe(4);
    expect(defaultThreads(env(4), multi)).toBe(2);
    expect(defaultThreads(env(2), multi)).toBe(1);
    expect(defaultThreads(env(1), multi)).toBe(1);
    expect(defaultThreads(env(16), multi)).toBe(8);
  });

  it('значение из хранилища принимается только как чип шкалы', () => {
    const multi = build('lite-multi');
    expect(clampThreads(4, env(8), multi)).toBe(4);
    expect(clampThreads(8, env(8), multi)).toBe(8);
    
    expect(clampThreads(8, env(4), multi)).toBe(2);
    expect(clampThreads(3, env(8), multi)).toBe(4);
    expect(clampThreads('8', env(8), multi)).toBe(4);
    expect(clampThreads(null, env(8), multi)).toBe(4);
    expect(clampThreads(undefined, env(8), multi)).toBe(4);
  });

  it('мусор в числе ядер считается одним ядром', () => {
    expect(usableCores({ crossOriginIsolated: true, hardwareConcurrency: 0 })).toBe(1);
    expect(usableCores({ crossOriginIsolated: true, hardwareConcurrency: Number.NaN })).toBe(1);
    expect(usableCores({ crossOriginIsolated: true, hardwareConcurrency: 2.7 })).toBe(2);
  });
});

describe('detectEngineEnvironment', () => {
  it('отдаёт булеву изоляцию и хотя бы одно ядро', () => {
    const environment = detectEngineEnvironment();
    expect(typeof environment.crossOriginIsolated).toBe('boolean');
    expect(Number.isInteger(environment.hardwareConcurrency)).toBe(true);
    expect(environment.hardwareConcurrency).toBeGreaterThanOrEqual(1);
  });

  it('без navigator считает, что ядро одно (не браузер, а воркер/скрипт)', () => {
    vi.stubGlobal('navigator', undefined);
    try {
      expect(detectEngineEnvironment().hardwareConcurrency).toBe(1);
    } finally {
      vi.unstubAllGlobals();
    }
  });
});
