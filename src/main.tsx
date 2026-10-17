import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { bootstrapAuth } from '@/features/auth/hooks/auth-store';
import { watchSwUpdatesInBrowser } from '@/features/pwa/utils/register-sw';
import { App } from '@/app';
import { ErrorBoundary } from '@/components/error-boundary';
import '@/styles/global.css';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error('Не найден #root для монтирования приложения');
}


async function enableMocking(): Promise<void> {
  if (!import.meta.env.DEV) return;
  console.log('import.meta.env.VITE_USE_MOCKS', import.meta.env.VITE_USE_MOCKS);
  if (import.meta.env.VITE_USE_MOCKS !== '1') return;
  try {
    const { worker } = await import('./mocks/browser');
    await worker.start({ onUnhandledRequest: 'bypass' });
  } catch (err) {
    
    console.warn('MSW не запущен:', err);
  }
}

async function startApp(): Promise<void> {
  await enableMocking();
  
  await bootstrapAuth();
  createRoot(rootElement!).render(
    <StrictMode>
      <QueryClientProvider client={queryClient}>
        
        <ErrorBoundary>
          <App />
        </ErrorBoundary>
      </QueryClientProvider>
    </StrictMode>,
  );
}





if (import.meta.env.PROD) watchSwUpdatesInBrowser();

void startApp();
