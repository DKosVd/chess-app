import { lazy, type ComponentType } from 'react';
import type { AccessFeature, AppNavId } from '@/features/access/constants';
import type { NavChildEntry } from '@/features/access/access';
import type { ChromeKind } from '@/features/shell/chrome';
import type { SkeletonKind } from '@/features/shell/skeletons';
import { ROUTES } from '@/routes';
import {
  Activity,
  CreditCard,
  Dumbbell,
  Home,
  Library,
  Puzzle,
  RotateCcw,
  Search,
  Settings,
  Swords,
  Target,
  Trophy,
  type LucideIcon,
} from 'lucide-react';
import { STR } from '@/ui/strings';


export interface AppRouteEntry {
  path: string;
  Component: ComponentType;
  
  layout: 'guest' | 'auth';
  
  feature?: AccessFeature;
  
  chrome?: ChromeKind;
  
  skeleton?: SkeletonKind;
  
  title?: string;
  
  nav?: {
    id: AppNavId;
    label: string;
    icon: LucideIcon;
    
    children?: readonly NavChildEntry[];
  };
}

const HomePage = lazy(() => import('@/pages/home-page').then((m) => ({ default: m.HomePage })));
const LoginPage = lazy(() => import('@/pages/login-page').then((m) => ({ default: m.LoginPage })));
const RegisterPage = lazy(() =>
  import('@/pages/register-page').then((m) => ({ default: m.RegisterPage })),
);
const OnboardingPage = lazy(() =>
  import('@/pages/onboarding-page').then((m) => ({ default: m.OnboardingPage })),
);
const TrainingRoomPage = lazy(() =>
  import('@/pages/training-room-page').then((m) => ({ default: m.TrainingRoomPage })),
);
const TrainingDrillsPage = lazy(() =>
  import('@/pages/training-drills-page').then((m) => ({ default: m.TrainingDrillsPage })),
);
const TrainingPuzzlesPage = lazy(() =>
  import('@/pages/training-puzzles-page').then((m) => ({ default: m.TrainingPuzzlesPage })),
);
const TrainingPickPage = lazy(() =>
  import('@/pages/training-pick-page').then((m) => ({ default: m.TrainingPickPage })),
);
const AnalysisPage = lazy(() =>
  import('@/pages/analysis-page').then((m) => ({ default: m.AnalysisPage })),
);
const PlaygroundPage = lazy(() =>
  import('@/pages/playground-page').then((m) => ({ default: m.PlaygroundPage })),
);
const PlaygroundBossPage = lazy(() =>
  import('@/pages/playground-boss-page').then((m) => ({ default: m.PlaygroundBossPage })),
);
const ReviewPage = lazy(() =>
  import('@/pages/review-page').then((m) => ({ default: m.ReviewPage })),
);
const ReviewPositionPage = lazy(() =>
  import('@/pages/review-position-page').then((m) => ({ default: m.ReviewPositionPage })),
);
const ChallengePage = lazy(() =>
  import('@/pages/challenge-page').then((m) => ({ default: m.ChallengePage })),
);
const BillingPage = lazy(() =>
  import('@/pages/billing-page').then((m) => ({ default: m.BillingPage })),
);
const ProfilePage = lazy(() =>
  import('@/pages/profile-page').then((m) => ({ default: m.ProfilePage })),
);
const SettingsPage = lazy(() =>
  import('@/pages/settings-page').then((m) => ({ default: m.SettingsPage })),
);
const CatalogPage = lazy(() =>
  import('@/pages/catalog-page').then((m) => ({ default: m.CatalogPage })),
);
const CoursePage = lazy(() =>
  import('@/pages/course-page').then((m) => ({ default: m.CoursePage })),
);
const CatalogIdeaPage = lazy(() =>
  import('@/pages/catalog-idea-page').then((m) => ({ default: m.CatalogIdeaPage })),
);
const CatalogGamePage = lazy(() =>
  import('@/pages/catalog-game-page').then((m) => ({ default: m.CatalogGamePage })),
);
const StatsPage = lazy(() => import('@/pages/stats-page').then((m) => ({ default: m.StatsPage })));
const DrillKindPage = lazy(() =>
  import('@/pages/drill-kind-page').then((m) => ({ default: m.DrillKindPage })),
);
const DrillRunPage = lazy(() =>
  import('@/pages/drill-run-page').then((m) => ({ default: m.DrillRunPage })),
);
const PuzzlesRunPage = lazy(() =>
  import('@/pages/puzzles-run-page').then((m) => ({ default: m.PuzzlesRunPage })),
);
const ThemePage = lazy(() => import('@/pages/theme-page').then((m) => ({ default: m.ThemePage })));


export const APP_ROUTES: readonly AppRouteEntry[] = [
  {
    path: ROUTES.login,
    skeleton: 'login',
    Component: LoginPage,
    layout: 'guest',
    title: STR.auth.loginTitle,
  },
  {
    path: ROUTES.register,
    skeleton: 'register',
    Component: RegisterPage,
    layout: 'guest',
    title: STR.auth.registerTitle,
  },
  {
    path: ROUTES.home,
    skeleton: 'home',
    Component: HomePage,
    layout: 'auth',
    nav: { id: 'home', label: STR.nav.home, icon: Home },
  },
  {
    path: ROUTES.onboardingFree,
    skeleton: 'onboarding',
    Component: OnboardingPage,
    layout: 'auth',
    title: STR.onboarding.title,
  },
  {
    path: ROUTES.trainingRoom,
    skeleton: 'drills',
    Component: TrainingRoomPage,
    layout: 'auth',
    feature: 'training',
    nav: {
      id: 'training',
      label: STR.nav.trainingRoom,
      icon: Target,
      
      children: [
        {
          id: 'trainDrills',
          href: ROUTES.trainDrills,
          label: STR.nav.trainDrills,
          icon: Dumbbell,
          feature: 'drills',
        },
        {
          id: 'trainPuzzles',
          href: ROUTES.trainPuzzles,
          label: STR.nav.trainPuzzles,
          icon: Puzzle,
          feature: 'puzzles',
        },
        
      ],
    },
  },
  {
    path: ROUTES.trainDrills,
    skeleton: 'drills',
    Component: TrainingDrillsPage,
    layout: 'auth',
    feature: 'drills',
    title: STR.nav.trainDrills,
  },
  {
    path: ROUTES.trainPuzzles,
    skeleton: 'puzzles',
    Component: TrainingPuzzlesPage,
    layout: 'auth',
    feature: 'puzzles',
    title: STR.nav.trainPuzzles,
  },
  {
    path: ROUTES.trainPick,
    skeleton: 'pick',
    Component: TrainingPickPage,
    layout: 'auth',
    feature: 'training',
    title: STR.nav.trainPick,
    
    chrome: 'board',
  },
  {
    path: ROUTES.analysis,
    skeleton: 'board',
    Component: AnalysisPage,
    layout: 'auth',
    feature: 'analysis',
    chrome: 'board',
    nav: { id: 'analysis', label: STR.nav.analysis, icon: Search },
  },
  {
    path: ROUTES.playground,
    skeleton: 'playground',
    Component: PlaygroundPage,
    layout: 'auth',
    feature: 'playground',
    nav: { id: 'playground', label: STR.nav.playground, icon: Swords },
  },
  
  {
    path: ROUTES.playgroundBoss,
    skeleton: 'board',
    Component: PlaygroundBossPage,
    layout: 'auth',
    feature: 'playground',
    chrome: 'board',
    title: STR.playground.title,
  },
  {
    path: ROUTES.catalog,
    skeleton: 'catalog',
    Component: CatalogPage,
    layout: 'auth',
    feature: 'catalog',
    nav: { id: 'catalog', label: STR.nav.catalog, icon: Library },
  },
  {
    path: ROUTES.review,
    skeleton: 'review',
    Component: ReviewPage,
    layout: 'auth',
    feature: 'review',
    nav: { id: 'review', label: STR.nav.review, icon: RotateCcw },
  },
  {
    path: ROUTES.challenge,
    skeleton: 'challenge',
    Component: ChallengePage,
    layout: 'auth',
    feature: 'challenge',
    chrome: 'board',
    nav: { id: 'challenge', label: STR.nav.challenge, icon: Trophy },
  },
  {
    path: ROUTES.billing,
    skeleton: 'billing',
    Component: BillingPage,
    layout: 'auth',
    feature: 'billing',
    nav: { id: 'billing', label: STR.nav.billing, icon: CreditCard },
  },
  {
    path: ROUTES.stats,
    skeleton: 'stats',
    Component: StatsPage,
    layout: 'auth',
    feature: 'stats',
    nav: { id: 'stats', label: STR.nav.stats, icon: Activity },
  },
  
  
  {
    path: ROUTES.profile,
    skeleton: 'profile',
    Component: ProfilePage,
    layout: 'auth',
    feature: 'profile',
    title: STR.profile.title,
  },
  {
    path: ROUTES.settings,
    skeleton: 'board',
    Component: SettingsPage,
    layout: 'auth',
    feature: 'settings',
    
    chrome: 'board',
    nav: { id: 'settings', label: STR.nav.settings, icon: Settings },
  },
  {
    path: ROUTES.reviewPosition,
    skeleton: 'board',
    Component: ReviewPositionPage,
    layout: 'auth',
    feature: 'review',
    chrome: 'board',
    title: STR.nav.review,
  },
  {
    path: ROUTES.course,
    skeleton: 'course',
    Component: CoursePage,
    layout: 'auth',
    feature: 'catalog',
    chrome: 'board',
    title: STR.catalog.tabTitles.course,
  },
  {
    path: ROUTES.catalogIdea,
    skeleton: 'board',
    Component: CatalogIdeaPage,
    layout: 'auth',
    feature: 'catalog',
    
    chrome: 'board',
    title: STR.catalog.tabTitles.idea,
  },
  {
    path: ROUTES.catalogGame,
    skeleton: 'board',
    Component: CatalogGamePage,
    layout: 'auth',
    feature: 'catalog',
    chrome: 'board',
    title: STR.catalog.tabTitles.game,
  },
  {
    path: ROUTES.drillKind,
    skeleton: 'drillKind',
    Component: DrillKindPage,
    layout: 'auth',
    feature: 'drills',
    title: STR.nav.trainDrills,
  },
  {
    path: ROUTES.drillRun,
    skeleton: 'board',
    Component: DrillRunPage,
    layout: 'auth',
    feature: 'drills',
    chrome: 'board',
    title: STR.nav.trainDrills,
  },
  {
    path: ROUTES.puzzlesRun,
    skeleton: 'board',
    Component: PuzzlesRunPage,
    layout: 'auth',
    feature: 'puzzles',
    chrome: 'board',
    title: STR.nav.trainPuzzles,
  },
  
  
  {
    path: ROUTES.theme,
    
    skeleton: 'theme',
    Component: ThemePage,
    layout: 'auth',
    feature: 'plan',
    chrome: 'board',
    title: STR.nav.dailyPlan,
  },
];
