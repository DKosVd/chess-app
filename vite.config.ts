import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { VitePWA } from 'vite-plugin-pwa';
import {
  SW_NAVIGATE_DENYLIST,
  SW_NAVIGATE_FALLBACK,
  SW_PRECACHE_IGNORES,
  SW_PRECACHE_PATTERNS,
  SW_RUNTIME_CACHING,
} from './src/pwa/sw-config';
import { existsSync, rmSync } from 'node:fs';
import { fileURLToPath, URL } from 'node:url';


const ISOLATION_HEADERS = {
  'Cross-Origin-Opener-Policy': 'same-origin',
  'Cross-Origin-Embedder-Policy': 'require-corp',
};


export default defineConfig(({ mode }) => {
  
  
  const env = loadEnv(mode, process.cwd(), '');

  return {
    plugins: [
      react(),
      tailwindcss(),
      
      
      VitePWA({
        
        
        manifest: false,
        
        registerType: 'autoUpdate',
        
        injectRegister: 'script',
        
        devOptions: { enabled: false },
        workbox: {
          globPatterns: [...SW_PRECACHE_PATTERNS],
          globIgnores: [...SW_PRECACHE_IGNORES],
          navigateFallback: SW_NAVIGATE_FALLBACK,
          navigateFallbackDenylist: [...SW_NAVIGATE_DENYLIST],
          runtimeCaching: [...SW_RUNTIME_CACHING],
          cleanupOutdatedCaches: true,
        },
      }),
      {
        
        
        
        
        
        
        name: 'strip-non-artifact-files',
        closeBundle() {
          const doomed = ['./dist/mockServiceWorker.js', './dist/engines'];
          for (const relative of doomed) {
            const path = fileURLToPath(new URL(relative, import.meta.url));
            if (!existsSync(path)) continue;
            rmSync(path, { recursive: true, force: true });
            console.log(`[vite] не попало в сборку: ${path}`);
          }
        },
      },
    ],
    resolve: {
      alias: {
        '@': fileURLToPath(new URL('./src', import.meta.url)),
      },
    },
    server: {
      
      headers: ISOLATION_HEADERS,
      
      
      
      
      
      
      
      
      
      
      
      ...(env.VITE_MEDIA_PROXY_TARGET
        ? {
            '/media-proxy': {
              target: env.VITE_MEDIA_PROXY_TARGET,
              changeOrigin: true,
              rewrite: (path: string) => path.replace(/^\/media-proxy/, ''),
            },
          }
        : {}),
      '/api': {
        target: env.VITE_API_PROXY_TARGET || 'http://localhost:8080',
        changeOrigin: true,
      },
    },
    
    preview: {
      headers: ISOLATION_HEADERS,
    },
  };
});
