


export type EngineNet = 'lite' | 'full';


export type EngineBuildId = `${EngineNet}-single` | `${EngineNet}-multi`;

export interface EngineBuild {
  id: EngineBuildId;
  
  net: EngineNet;
  
  url: string;
  
  sizeMb: number;
  
  threads: boolean;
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
      url: '/stockfish-worker/stockfish-19-lite-single.js',
      sizeMb: 1.7,
      threads: false,
    },
  ],
  
  [
    'lite-multi',
    {
      id: 'lite-multi',
      net: 'lite',
      url: '/stockfish-worker/stockfish-19-lite.js',
      sizeMb: 1.6,
      threads: true,
    },
  ],
  
  [
    'full-single',
    {
      id: 'full-single',
      net: 'full',
      url: '/engines/stockfish-19-single.js',
      sizeMb: 94.5,
      threads: false,
    },
  ],
  
  [
    'full-multi',
    {
      id: 'full-multi',
      net: 'full',
      url: '/engines/stockfish-19.js',
      sizeMb: 94.5,
      threads: true,
    },
  ],
]);


export const ENGINE_SINGLE_BUILDS: ReadonlySet<EngineBuildId> = new Set(
  [...ENGINE_BUILDS.values()].filter((build) => !build.threads).map((build) => build.id),
);


export const ENGINE_THREAD_OPTIONS = [1, 2, 4, 8] as const;


export const ENGINE_THREADS_MAX = 8;


export const ENGINE_WORKER_URL = ENGINE_BUILDS.get('lite-single')!.url;


export const ENGINE_TIMEOUT_MS = 8000;


export const ENGINE_STOP_GRACE_MS = 2000;
