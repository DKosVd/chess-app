import {
  ENGINE_BUILDS,
  ENGINE_DEFAULT_THREADS,
  ENGINE_SINGLE_BUILDS,
  ENGINE_THREAD_OPTIONS,
  ENGINE_THREADS_MAX,
  type EngineBuild,
  type EngineBuildId,
} from '@/features/engine/constants';




export interface EngineEnvironment {
  
  crossOriginIsolated: boolean;
  
  hardwareConcurrency: number;
}


export const ENGINE_OVERRIDE_PARAM = 'engine';


const ENGINE_OVERRIDE_ALIASES: ReadonlyMap<string, EngineBuildId> = new Map([
  ['full', 'full-multi'],
  ['lite', 'lite-multi'],
]);


export function engineBuildOf(id: EngineBuildId): EngineBuild {
  return ENGINE_BUILDS.get(id)!;
}


export function engineBuildById(id: string): EngineBuild | null {
  return ENGINE_BUILDS.get(id as EngineBuildId) ?? null;
}


export function isMultiUsable(environment: EngineEnvironment): boolean {
  return environment.crossOriginIsolated;
}


function asUsableBuild(candidate: EngineBuild, environment: EngineEnvironment): EngineBuild {
  if (isMultiUsable(environment) || ENGINE_SINGLE_BUILDS.has(candidate.id)) return candidate;
  return singleVariantOf(candidate);
}


export function singleVariantOf(build: EngineBuild): EngineBuild {
  return engineBuildOf(`${build.net}-single`);
}


function autoBuild(environment: EngineEnvironment): EngineBuild {
  return engineBuildOf(isMultiUsable(environment) ? 'lite-multi' : 'lite-single');
}


export function fallbackBuild(
  environment: EngineEnvironment,
  build: EngineBuild,
): EngineBuild | null {
  if (build.net === 'full') return autoBuild(environment);
  return build.threads ? singleVariantOf(build) : null;
}


function overrideBuild(override: string | null | undefined): EngineBuild | null {
  const value = override?.trim().toLowerCase() ?? '';
  const alias = ENGINE_OVERRIDE_ALIASES.get(value);
  return engineBuildById(alias ?? value);
}


export function resolveEngineBuild(
  environment: EngineEnvironment,
  override?: string | null,
): EngineBuild {
  return asUsableBuild(overrideBuild(override) ?? autoBuild(environment), environment);
}


export function usableCores(environment: EngineEnvironment): number {
  const value = environment.hardwareConcurrency;
  return Number.isFinite(value) && value >= 1 ? Math.floor(value) : 1;
}


export function maxThreads(environment: EngineEnvironment): number {
  return Math.min(ENGINE_THREADS_MAX, usableCores(environment));
}


export function threadChips(environment: EngineEnvironment): number[] {
  const limit = maxThreads(environment);
  return ENGINE_THREAD_OPTIONS.filter((option) => option <= limit);
}


export function threadsScale(environment: EngineEnvironment, build: EngineBuild): number[] {
  return build.threads ? threadChips(environment) : [ENGINE_DEFAULT_THREADS];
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


export function engineOverrideFromLocation(search: string): string | null {
  const raw = new URLSearchParams(search).get(ENGINE_OVERRIDE_PARAM);
  const value = raw?.trim().toLowerCase() ?? '';
  if (ENGINE_OVERRIDE_ALIASES.has(value) || engineBuildById(value) !== null) return value;
  return null;
}
