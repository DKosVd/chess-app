import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, waitFor } from '@testing-library/react';
import { delay, http } from 'msw';
import { beforeAll, describe, expect, it } from 'vitest';
import { Router } from 'wouter';
import { RouteSkeleton } from '@/components/route-skeleton';
import { bootstrapAuth } from '@/features/auth/auth-store';
import { setActiveMockUser } from '@/mocks/handlers/auth';
import { handlers } from '@/mocks/handlers';
import { ROUTES } from '@/routes';
import { PERSONAS } from '@/test/personas';
import { blockTreeOf, diffBlockTree, formatShapeDiff, type ShapeMode } from '@/test/page-shape';
import { server } from '@/test/setup-tests';




const PERSONA = 'lite' as const;


const BOOTSTRAP_ENDPOINTS = /\/api\/v1\/(me|profile)$/;

beforeAll(() => {
  
  server.use(
    ...handlers
      .filter((handler) => !BOOTSTRAP_ENDPOINTS.test(String(handler.info.path)))
      .map((handler) => http.all(handler.info.path as string, () => delay('infinite'))),
  );
});


function queryClient(): QueryClient {
  return new QueryClient({ defaultOptions: { queries: { retry: false, staleTime: 0 } } });
}


interface Pair {
  name: string;
  route: string;
  
  load: () => Promise<{ [key: string]: unknown }>;
  
  component: string;
  
  mode?: ShapeMode;
}

const PAIRS: Pair[] = [
  {
    name: 'главная',
    route: ROUTES.home,
    load: () => import('@/pages/home-page'),
    component: 'HomePage',
  },
  {
    name: 'статистика',
    route: ROUTES.stats,
    load: () => import('@/pages/stats-page'),
    component: 'StatsPage',
  },
  {
    name: 'разбор',
    route: ROUTES.review,
    load: () => import('@/pages/review-page'),
    component: 'ReviewPage',
  },
  {
    name: 'каталог',
    route: ROUTES.catalog,
    load: () => import('@/pages/catalog-page'),
    component: 'CatalogPage',
  },
  {
    name: 'курс',
    
    
    route: '/catalog/courses/11111111-1111-4111-8111-111111111111',
    load: () => import('@/pages/course-page'),
    component: 'CoursePage',
  },
  {
    name: 'тема дня',
    route: ROUTES.theme.replace(':themeId', 'theme-fork'),
    load: () => import('@/pages/theme-page'),
    component: 'ThemePage',
  },
  {
    name: 'выбор сессии',
    mode: 'board',
    route: ROUTES.trainPick,
    load: () => import('@/pages/training-pick-page'),
    component: 'TrainingPickPage',
  },
  {
    name: 'витрина дриллов',
    route: ROUTES.trainDrills,
    load: () => import('@/pages/training-drills-page'),
    component: 'TrainingDrillsPage',
  },
  {
    name: 'настройка дрилла',
    route: ROUTES.drillKind.replace(':kind', 'intuition'),
    load: () => import('@/pages/drill-kind-page'),
    component: 'DrillKindPage',
  },
  {
    name: 'пазлы',
    route: ROUTES.trainPuzzles,
    load: () => import('@/pages/training-puzzles-page'),
    component: 'TrainingPuzzlesPage',
  },
  {
    name: 'площадка',
    route: ROUTES.playground,
    load: () => import('@/pages/playground-page'),
    component: 'PlaygroundPage',
  },
  {
    name: 'тарифы',
    route: ROUTES.billing,
    load: () => import('@/pages/billing-page'),
    component: 'BillingPage',
  },
  {
    name: 'профиль',
    route: ROUTES.profile,
    load: () => import('@/pages/profile-page'),
    component: 'ProfilePage',
  },
  {
    name: 'вход',
    route: ROUTES.login,
    load: () => import('@/pages/login-page'),
    component: 'LoginPage',
  },
  {
    name: 'регистрация',
    route: ROUTES.register,
    load: () => import('@/pages/register-page'),
    component: 'RegisterPage',
  },
  {
    name: 'онбординг',
    route: ROUTES.onboardingFree,
    load: () => import('@/pages/onboarding-page'),
    component: 'OnboardingPage',
  },
  {
    name: 'челлендж',
    route: ROUTES.challenge,
    load: () => import('@/pages/challenge-page'),
    component: 'ChallengePage',
  },
  {
    name: 'прогон дрилла',
    mode: 'board',
    route: ROUTES.drillRun.replace(':kind', 'intuition'),
    load: () => import('@/pages/drill-run-page'),
    component: 'DrillRunPage',
  },
  {
    name: 'прогон пазлов',
    mode: 'board',
    route: ROUTES.puzzlesRun.replace(':angle', 'mix'),
    load: () => import('@/pages/puzzles-run-page'),
    component: 'PuzzlesRunPage',
  },
  {
    name: 'просмотр идеи',
    mode: 'board',
    route: ROUTES.catalogIdea.replace(':id', '06060606-0606-4606-8606-060606060606'),
    load: () => import('@/pages/catalog-idea-page'),
    component: 'CatalogIdeaPage',
  },
  {
    name: 'разбор позиции',
    mode: 'board',
    route: ROUTES.reviewPosition.replace(':positionId', 'pos-1'),
    load: () => import('@/pages/review-position-page'),
    component: 'ReviewPositionPage',
  },
  {
    name: 'разбор партии',
    mode: 'board',
    route: ROUTES.analysis,
    load: () => import('@/pages/analysis-page'),
    component: 'AnalysisPage',
  },
  {
    name: 'настройки доски',
    mode: 'board',
    route: ROUTES.settings,
    load: () => import('@/pages/settings-page'),
    component: 'SettingsPage',
  },
];


function screenTree() {
  return blockTreeOf(document.querySelector('main') ?? document.body);
}

describe('Форма ожидания повторяет страницу', () => {
  for (const pair of PAIRS) {
    it(`${pair.name}: блоки страницы и формы совпадают`, async () => {
      
      setActiveMockUser(PERSONAS[PERSONA].userId);
      await bootstrapAuth();
      const chunk = await pair.load();
      const Page = chunk[pair.component] as () => React.JSX.Element;
      window.history.pushState({}, '', pair.route);
      const page = render(
        <QueryClientProvider client={queryClient()}>
          <Router>
            <Page />
          </Router>
        </QueryClientProvider>,
      );
      
      
      await waitFor(() => {
        expect(
          blockTreeOf(document.querySelector('main') ?? document.body).children.length,
        ).toBeGreaterThan(0);
      });
      const pageTree = screenTree();
      page.unmount();

      
      window.history.pushState({}, '', pair.route);
      render(
        <Router>
          <RouteSkeleton />
        </Router>,
      );
      const shapeTree = blockTreeOf(document.body);

      
      const mismatches = diffBlockTree(pageTree, shapeTree, pair.mode ?? 'strict');
      expect(mismatches, formatShapeDiff(mismatches)).toEqual([]);
    });
  }

  it('персона сверки — LITE: у неё есть и план дня, и доступ к разделам', () => {
    
    expect(PERSONAS[PERSONA].tier).toBe('LITE');
  });
});
