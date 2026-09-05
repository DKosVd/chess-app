import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';




export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const useMocks = env.VITE_USE_MOCKS ?? (mode === 'development' ? '1' : '0');

  return {
    plugins: [react()],
    server: {
      proxy:
        useMocks === '0'
          ? {
              '/api/v1': {
                target: 'http://localhost:8080',
                changeOrigin: true,
              },
            }
          : undefined,
    },
  };
});
