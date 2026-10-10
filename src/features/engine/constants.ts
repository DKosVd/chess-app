


export type EngineNet = 'lite' | 'full';


export type EngineBuildId = `${EngineNet}-single` | `${EngineNet}-multi`;

export interface EngineBuild {
  id: EngineBuildId;
  
  net: EngineNet;
  
  url: string;
  
  sizeMb: number;
  
  threads: boolean;
  
  startTimeoutMs: number;
}


const LITE_START_TIMEOUT_MS = 8000;
const FULL_START_TIMEOUT_MS = 60_000;


export const ENGINE_FILES_VERSION = '19.0.0';


function engineUrl(file: string): string {
  return `/engines/${file}?v=${ENGINE_FILES_VERSION}`;
}


export const ENGINE_BUILDS: ReadonlyMap<EngineBuildId, EngineBuild> = new Map<
  EngineBuildId,
  EngineBuild
>([
  [
    'lite-single',
    {
      id: 'lite-single',
      net: 'lite',
      url: engineUrl('stockfish-19-lite-single.js'),
      sizeMb: 1.7,
      threads: false,
      startTimeoutMs: LITE_START_TIMEOUT_MS,
    },
  ],
  
  [
    'lite-multi',
    {
      id: 'lite-multi',
      net: 'lite',
      url: engineUrl('stockfish-19-lite.js'),
      sizeMb: 1.6,
      threads: true,
      startTimeoutMs: LITE_START_TIMEOUT_MS,
    },
  ],
  
  [
    'full-single',
    {
      id: 'full-single',
      net: 'full',
      url: engineUrl('stockfish-19-single.js'),
      sizeMb: 94.5,
      threads: false,
      startTimeoutMs: FULL_START_TIMEOUT_MS,
    },
  ],
  
  [
    'full-multi',
    {
      id: 'full-multi',
      net: 'full',
      url: engineUrl('stockfish-19.js'),
      sizeMb: 94.5,
      threads: true,
      startTimeoutMs: FULL_START_TIMEOUT_MS,
    },
  ],
]);


export const ENGINE_SINGLE_BUILDS: ReadonlySet<EngineBuildId> = new Set(
  [...ENGINE_BUILDS.values()].filter((build) => !build.threads).map((build) => build.id),
);


export const ENGINE_THREAD_OPTIONS = [1, 2, 4, 8] as const;


export const ENGINE_THREADS_MAX = 8;


export const ENGINE_DEFAULT_THREADS = 1;


export const ENGINE_STOP_GRACE_MS = 2000;
