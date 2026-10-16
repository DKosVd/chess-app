


export const SW_PRECACHE_PATTERNS = ['**/*.{js,css,html,svg,png,ico,webmanifest}'] as const;


export const SW_PRECACHE_IGNORES = [
  '**/engines/**', 
  '**/fonts/**', 
  '**/sounds/**', 
  '**/pieces/**', 
  '**/splash/**', 
  '**/hls-*.js', 
  '**/mockServiceWorker.js', 
] as const;


export const SW_NAVIGATE_FALLBACK = '/index.html';


export const SW_NAVIGATE_DENYLIST: readonly RegExp[] = [/^\/api\//, /^\/engines\//];


export type SwHandler = 'CacheFirst' | 'NetworkOnly';

export interface SwCacheRule {
  urlPattern: RegExp;
  handler: SwHandler;
  options?: {
    cacheName?: string;
    expiration?: { maxEntries?: number; maxAgeSeconds?: number };
  };
}


const YEAR = 60 * 60 * 24 * 365;


export const SW_RUNTIME_CACHING: readonly SwCacheRule[] = [
  
  
  {
    urlPattern: /\/engines\/stockfish-19-lite/,
    handler: 'CacheFirst',
    options: { cacheName: 'engine-lite', expiration: { maxEntries: 8, maxAgeSeconds: YEAR } },
  },
  
  {
    urlPattern: /\/(?:fonts|sounds|pieces)\//,
    handler: 'CacheFirst',
    options: { cacheName: 'static-assets', expiration: { maxEntries: 64, maxAgeSeconds: YEAR } },
  },
  
  {
    urlPattern: /\/api\//,
    handler: 'NetworkOnly',
  },
  
  
  {
    urlPattern: /\/hls-[\w-]+\.js$/,
    handler: 'CacheFirst',
    options: { cacheName: 'hls-player', expiration: { maxEntries: 4, maxAgeSeconds: YEAR } },
  },
];
