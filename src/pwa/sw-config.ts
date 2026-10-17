


export const SW_PRECACHE_PATTERNS = ['**/*.{js,css,svg,png,ico,webmanifest}'] as const;


export const SW_PRECACHE_IGNORES = [
  '**/engines/**', 
  '**/fonts/**', 
  '**/sounds/**', 
  '**/pieces/**', 
  '**/splash/**', 
  '**/mockServiceWorker.js', 
] as const;


export type SwHandler = 'CacheFirst' | 'NetworkFirst' | 'NetworkOnly';


export type SwUrlPattern = RegExp | ((context: { request: Request }) => boolean);

export interface SwCacheRule {
  urlPattern: SwUrlPattern;
  handler: SwHandler;
  options?: {
    cacheName?: string;
    expiration?: { maxEntries?: number; maxAgeSeconds?: number };
    
    networkTimeoutSeconds?: number;
  };
}


const YEAR = 60 * 60 * 24 * 365;


export const SW_RUNTIME_CACHING: readonly SwCacheRule[] = [
  
  {
    urlPattern: ({ request }) => request.mode === 'navigate',
    handler: 'NetworkFirst',
    options: {
      cacheName: 'html-cache',
      expiration: { maxEntries: 1 },
      networkTimeoutSeconds: 3,
    },
  },
  
  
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
];
