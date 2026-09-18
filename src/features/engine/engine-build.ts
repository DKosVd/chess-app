import {
  ENGINE_BUILDS,
  ENGINE_SINGLE_VARIANT,
  ENGINE_THREAD_OPTIONS,
  ENGINE_THREADS_MAX,
  type EngineBuild,
  type EngineBuildId,
} from './constants';




export interface EngineEnvironment {
  
  crossOriginIsolated: boolean;
  
  hardwareConcurrency: number;
}


export const ENGINE_OVERRIDE_PARAM = 'engine';


const ENGINE_OVERRIDE_ALIASES = {
  full: 'full-multi',
  lite: 'lite-multi',
} as const satisfies Record<string, EngineBuildId>;


export type EngineOverride = EngineBuildId | keyof typeof ENGINE_OVERRIDE_ALIASES;


function hasOwn(object: object, key: string): boolean {
  return Object.prototype.hasOwnProperty.call(object, key);
}

function isEngineBuildId(value: string): value is EngineBuildId {
  return hasOwn(ENGINE_BUILDS, value);
}

function isOverrideAlias(value: string): value is keyof typeof ENGINE_OVERRIDE_ALIASES {
  return hasOwn(ENGINE_OVERRIDE_ALIASES, value);
}


export function isMultiUsable(environment: EngineEnvironment): boolean {
  return environment.crossOriginIsolated;
}


function asUsableBuild(build: EngineBuild, environment: EngineEnvironment): EngineBuild {
  if (isMultiUsable(environment)) return build;
  return ENGINE_BUILDS[ENGINE_SINGLE_VARIANT[build.id]];
}


function autoBuild(environment: EngineEnvironment): EngineBuild {
  return ENGINE_BUILDS[isMultiUsable(environment) ? 'lite-multi' : 'lite-single'];
}


export function resolveEngineBuild(
  environment: EngineEnvironment,
  override: EngineOverride | null = null,
): EngineBuild {
  if (override === null) return asUsableBuild(autoBuild(environment), environment);
  if (isOverrideAlias(override)) {
    return asUsableBuild(ENGINE_BUILDS[ENGINE_OVERRIDE_ALIASES[override]], environment);
  }
  if (!isEngineBuildId(override)) return asUsableBuild(autoBuild(environment), environment);
  return asUsableBuild(ENGINE_BUILDS[override], environment);
}


export function usableCores(environment: EngineEnvironment): number {
  const value = environment.hardwareConcurrency;
  return Number.isFinite(value) && value >= 1 ? Math.floor(value) : 1;
}


export function maxThreads(environment: EngineEnvironment, build: EngineBuild): number {
  if (!build.threads) return 1;
  return Math.min(ENGINE_THREADS_MAX, usableCores(environment));
}


export function threadsScale(environment: EngineEnvironment, build: EngineBuild): number[] {
  const limit = maxThreads(environment, build);
  return ENGINE_THREAD_OPTIONS.filter((option) => option <= limit);
}


export function defaultThreads(environment: EngineEnvironment, build: EngineBuild): number {
  const spare = Math.max(1, usableCores(environment) - 1);
  let best = 1;
  for (const chip of threadsScale(environment, build)) {
    if (chip <= spare) best = chip;
  }
  return best;
}


export function clampThreads(
  value: unknown,
  environment: EngineEnvironment,
  build: EngineBuild,
): number {
  const scale = threadsScale(environment, build);
  return typeof value === 'number' && scale.includes(value)
    ? value
    : defaultThreads(environment, build);
}


export function detectEngineEnvironment(): EngineEnvironment {
  return {
    crossOriginIsolated: globalThis.crossOriginIsolated === true,
    hardwareConcurrency: typeof navigator === 'undefined' ? 1 : navigator.hardwareConcurrency,
  };
}


export function engineOverrideFromLocation(search: string): EngineOverride | null {
  const raw = new URLSearchParams(search).get(ENGINE_OVERRIDE_PARAM);
  const value = raw?.trim().toLowerCase() ?? '';
  if (isOverrideAlias(value)) return value;
  return isEngineBuildId(value) ? value : null;
}
