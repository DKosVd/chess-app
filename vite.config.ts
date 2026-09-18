import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { existsSync, unlinkSync } from 'node:fs';
import { fileURLToPath, URL } from 'node:url';


export default defineConfig(({ mode }) => {
  
  
  const env = loadEnv(mode, process.cwd(), '');

  return {
    plugins: [
      react(),
      tailwindcss(),
      {
        
        
        
        name: 'exclude-msw-worker-from-build',
        closeBundle() {
          const fileToRemove = fileURLToPath(
            new URL('./dist/mockServiceWorker.js', import.meta.url),
          );
          if (existsSync(fileToRemove)) {
            unlinkSync(fileToRemove);
            console.log(`[vite] удалён worker моков из сборки: ${fileToRemove}`);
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
      
      headers: {
        'Cross-Origin-Opener-Policy': 'same-origin',
        'Cross-Origin-Embedder-Policy': 'require-corp',
      },
      
      proxy: {
        '/api': {
          target: env.VITE_API_PROXY_TARGET || 'http://localhost:8080',
          changeOrigin: true,
        },
      },
    },
  };
});
