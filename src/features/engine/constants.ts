


export type EngineBuildId = 'lite-single' | 'lite-multi' | 'full-single' | 'full-multi';

export interface EngineBuild {
  id: EngineBuildId;
  
  url: string;
  
  sizeMb: number;
  
  threads: boolean;
}


export const ENGINE_BUILDS: Record<EngineBuildId, EngineBuild> = {
  'lite-single': {
    id: 'lite-single',
    url: '/stockfish-worker/stockfish-19-lite-single.js',
    sizeMb: 1.7,
    threads: false,
  },
  
  'lite-multi': {
    id: 'lite-multi',
    url: '/stockfish-worker/stockfish-19-lite.js',
    sizeMb: 1.6,
    threads: true,
  },
  
  'full-single': {
    id: 'full-single',
    url: '/engines/stockfish-19-single.js',
    sizeMb: 94.5,
    threads: false,
  },
  
  'full-multi': {
    id: 'full-multi',
    url: '/engines/stockfish-19.js',
    sizeMb: 94.5,
    threads: true,
  },
};


export const ENGINE_SINGLE_VARIANT: Record<EngineBuildId, EngineBuildId> = {
  'lite-single': 'lite-single',
  'lite-multi': 'lite-single',
  'full-single': 'full-single',
  'full-multi': 'full-single',
};


export const ENGINE_THREAD_OPTIONS = [1, 2, 4, 8] as const;


export const ENGINE_THREADS_MAX = 8;


export const ENGINE_WORKER_URL = ENGINE_BUILDS['lite-single'].url;


export const ENGINE_TIMEOUT_MS = 8000;


export const ENGINE_STOP_GRACE_MS = 2000;
