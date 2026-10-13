import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render } from '@testing-library/react';
import { App } from '@/app';
import { ErrorBoundary } from '@/components/error-boundary';
import { bootstrapAuth } from '@/features/auth/hooks/auth-store';
import { setActiveMockUser } from '@/mocks/handlers/auth';
import { PERSONAS, type PersonaId } from './personas';


export interface RenderAppOptions {
  
  as?: PersonaId | null;
}

export async function renderApp(route = '/', { as = 'lite' }: RenderAppOptions = {}) {
  
  
  
  const current = window.location.pathname + window.location.search;
  if (current !== route) {
    window.history.pushState(null, '', route);
  }

  setActiveMockUser(as ? PERSONAS[as].userId : null);
  await bootstrapAuth();

  
  
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false, staleTime: 0 } },
  });

  return render(
    <QueryClientProvider client={queryClient}>
      <ErrorBoundary>
        <App />
      </ErrorBoundary>
    </QueryClientProvider>,
  );
}
