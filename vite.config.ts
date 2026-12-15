import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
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
      
      proxy: {
        '/api': {
          target: env.VITE_API_PROXY_TARGET || 'http://localhost:8080',
          changeOrigin: true,
        },
        '/video': {
          target: 'https://runtime.video.cloud.yandex.net',
          changeOrigin: true,
          rewrite: (path) => path.replace(/^\/video/, ''),
          
          configure: (proxy) => {
            proxy.on('proxyReq', (request) => {
              request.removeHeader('cookie');
              request.removeHeader('authorization');
            });
          },
        },
      },
      
      watch: {
        ignored: ['**/coverage/**'],
      },
    },
    
    preview: {
      headers: ISOLATION_HEADERS,
    },
  };
});
