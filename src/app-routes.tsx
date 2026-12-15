import {
  Pulse,
  ClipboardText,
  Crown,
  Barbell,
  GridNine,
  House,
  Books,
  GraduationCap,
  Lightbulb,
  Notebook,
  PuzzlePiece,
  ArrowCounterClockwise,
  MagnifyingGlass,
  Sword,
  Target,
  Trophy,
  Flag,
  ChatCircleDots,
  type Icon as PhosphorIcon,
} from '@phosphor-icons/react';
import { lazy, type ComponentType } from 'react';
import type { AccessFeature, AppNavId, NavSection } from '@/features/access/constants';
import type { NavChildEntry } from '@/features/access/utils/access';
import { catalogTabHref } from '@/features/catalog/constants';
import { LEGAL_DOC_TITLES } from '@/features/legal/constants';
import type { ChromeKind } from '@/features/shell/utils/chrome';
import type { SidebarNavKind } from '@/features/shell/utils/sidebar-nav';
import { ROUTES } from '@/routes';
import { STR } from '@/ui/strings';


export interface AppRouteEntry {
  path: string;
  Component: ComponentType;
  
  layout: 'guest' | 'auth' | 'public';
  
  feature?: AccessFeature;
  
  chrome?: ChromeKind;
  
  sidebarNav?: SidebarNavKind;
  
  title?: string;
  
  nav?: {
    id: AppNavId;
    label: string;
    icon: PhosphorIcon;
    
    section?: NavSection;
    
    children?: readonly NavChildEntry[];
  };
}

const HomePage = lazy(() => import('@/pages/home-page').then((m) => ({ default: m.HomePage })));
const EventsPage = lazy(() =>
  import('@/pages/events-page').then((m) => ({ default: m.EventsPage })),
);
const EventPage = lazy(() => import('@/pages/event-page').then((m) => ({ default: m.EventPage })));
const EventLevelPage = lazy(() =>
  import('@/pages/event-level-page').then((m) => ({ default: m.EventLevelPage })),
);
const LoginPage = lazy(() => import('@/pages/login-page').then((m) => ({ default: m.LoginPage })));
const RegisterPage = lazy(() =>
  import('@/pages/register-page').then((m) => ({ default: m.RegisterPage })),
);
const ForgotPasswordPage = lazy(() =>
  import('@/pages/forgot-password-page').then((m) => ({ default: m.ForgotPasswordPage })),
);
const FeedbackPage = lazy(() =>
  import('@/pages/feedback-page').then((m) => ({ default: m.FeedbackPage })),
);
const ResetPasswordPage = lazy(() =>
  import('@/pages/reset-password-page').then((m) => ({ default: m.ResetPasswordPage })),
);
const LegalDocumentPage = lazy(() =>
  import('@/pages/legal-document-page').then((m) => ({ default: m.LegalDocumentPage })),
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
const TrainingMasterMovesPage = lazy(() =>
  import('@/pages/training-master-moves-page').then((m) => ({
    default: m.TrainingMasterMovesPage,
  })),
);
const TrainingPuzzlesPage = lazy(() =>
  import('@/pages/training-puzzles-page').then((m) => ({ default: m.TrainingPuzzlesPage })),
);
const PuzzlesCatalogPage = lazy(() =>
  import('@/pages/puzzles-catalog-page').then((m) => ({ default: m.PuzzlesCatalogPage })),
);
const AnalysisPage = lazy(() =>
  import('@/pages/analysis-page').then((m) => ({ default: m.AnalysisPage })),
);
const GameReviewPage = lazy(() =>
  import('@/pages/game-review-page').then((m) => ({ default: m.GameReviewPage })),
);
const GameReviewAnalysisPage = lazy(() =>
  import('@/pages/game-review-analysis-page').then((m) => ({
    default: m.GameReviewAnalysisPage,
  })),
);
const EditorPage = lazy(() =>
  import('@/pages/editor-page').then((m) => ({ default: m.EditorPage })),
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

const ReviewProgressPage = lazy(() =>
  import('@/pages/review-progress-page').then((m) => ({ default: m.ReviewProgressPage })),
);

const ReviewDrillPage = lazy(() =>
  import('@/pages/review-drill-page').then((m) => ({ default: m.ReviewDrillPage })),
);
const ChallengePage = lazy(() =>
  import('@/pages/challenge-page').then((m) => ({ default: m.ChallengePage })),
);
const ChallengeRedirectPage = lazy(() =>
  import('@/pages/challenge-redirect-page').then((m) => ({ default: m.ChallengeRedirectPage })),
);
const BillingPage = lazy(() =>
  import('@/pages/billing-page').then((m) => ({ default: m.BillingPage })),
);
const ProfilePage = lazy(() =>
  import('@/pages/profile-page').then((m) => ({ default: m.ProfilePage })),
);
const ShopPage = lazy(() => import('@/pages/shop-page').then((m) => ({ default: m.ShopPage })));
const SettingsPage = lazy(() =>
  import('@/pages/settings-page').then((m) => ({ default: m.SettingsPage })),
);
const CatalogPage = lazy(() =>
  import('@/pages/catalog-page').then((m) => ({ default: m.CatalogPage })),
);
const StudiesPage = lazy(() =>
  import('@/pages/studies-page').then((m) => ({ default: m.StudiesPage })),
);
const StudyPage = lazy(() => import('@/pages/study-page').then((m) => ({ default: m.StudyPage })));
const StudyNewPage = lazy(() =>
  import('@/pages/study-form-page').then((m) => ({ default: m.StudyNewPage })),
);
const StudyEditPage = lazy(() =>
  import('@/pages/study-form-page').then((m) => ({ default: m.StudyEditPage })),
);
const StudyJoinPage = lazy(() =>
  import('@/pages/study-join-page').then((m) => ({ default: m.StudyJoinPage })),
);
const CoursePage = lazy(() =>
  import('@/pages/course-page').then((m) => ({ default: m.CoursePage })),
);
const CourseChapterPage = lazy(() =>
  import('@/pages/course-chapter-page').then((m) => ({ default: m.CourseChapterPage })),
);
const CourseReviewPage = lazy(() =>
  import('@/pages/course-review-page').then((m) => ({ default: m.CourseReviewPage })),
);
const CourseExplorerPage = lazy(() =>
  import('@/pages/course-explorer-page').then((m) => ({ default: m.CourseExplorerPage })),
);
const CatalogIdeaPage = lazy(() =>
  import('@/pages/catalog-idea-page').then((m) => ({ default: m.CatalogIdeaPage })),
);
const CatalogGamePage = lazy(() =>
  import('@/pages/catalog-game-page').then((m) => ({ default: m.CatalogGamePage })),
);
const StatsPage = lazy(() => import('@/pages/stats-page').then((m) => ({ default: m.StatsPage })));
const DrillRunPage = lazy(() =>
  import('@/pages/drill-run-page').then((m) => ({ default: m.DrillRunPage })),
);
const PuzzlesRunPage = lazy(() =>
  import('@/pages/puzzles-run-page').then((m) => ({ default: m.PuzzlesRunPage })),
);
const PlanTaskPage = lazy(() =>
  import('@/pages/plan-task-page').then((m) => ({ default: m.PlanTaskPage })),
);
const TasksPage = lazy(() => import('@/pages/tasks-page').then((m) => ({ default: m.TasksPage })));


export const APP_ROUTES: readonly AppRouteEntry[] = [
  {
    path: ROUTES.login,
    Component: LoginPage,
    layout: 'guest',
    title: STR.auth.loginTitle,
  },
  {
    path: ROUTES.register,
    Component: RegisterPage,
    layout: 'guest',
    title: STR.auth.registerTitle,
  },
  {
    path: ROUTES.forgotPassword,
    Component: ForgotPasswordPage,
    layout: 'guest',
    title: STR.auth.forgotTitle,
  },
  {
    path: ROUTES.resetPassword,
    Component: ResetPasswordPage,
    layout: 'guest',
    title: STR.auth.resetTitle,
  },
  {
    path: ROUTES.home,
    Component: HomePage,
    layout: 'auth',
    nav: { id: 'home', label: STR.nav.home, icon: House },
  },
  {
    path: ROUTES.events,
    Component: EventsPage,
    layout: 'auth',
    feature: 'events',
    nav: { id: 'events', label: STR.nav.events, icon: Flag },
  },
  {
    path: ROUTES.eventLevel,
    Component: EventLevelPage,
    layout: 'auth',
    chrome: 'board',
    title: STR.events.levelTitle,
  },
  {
    path: ROUTES.event,
    Component: EventPage,
    layout: 'auth',
    title: STR.events.title,
  },
  {
    path: ROUTES.onboardingFree,
    Component: OnboardingPage,
    layout: 'auth',
    title: STR.onboarding.title,
  },
  {
    path: ROUTES.trainingRoom,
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
          icon: Barbell,
          feature: 'drills',
        },
        {
          id: 'trainMasterMoves',
          href: ROUTES.trainMasterMoves,
          label: STR.nav.trainMasterMoves,
          icon: Crown,
          feature: 'drills',
        },
        {
          id: 'trainPuzzles',
          href: ROUTES.trainPuzzles,
          label: STR.nav.trainPuzzles,
          icon: PuzzlePiece,
          feature: 'puzzles',
        },
        {
          id: 'trainChallenge',
          href: ROUTES.challenge,
          label: STR.nav.challenge,
          icon: Trophy,
          feature: 'challenge',
        },
      ],
    },
  },
  {
    path: ROUTES.trainDrills,
    Component: TrainingDrillsPage,
    layout: 'auth',
    feature: 'drills',
    title: STR.nav.trainDrills,
  },
  
  {
    path: ROUTES.trainMasterMoves,
    Component: TrainingMasterMovesPage,
    layout: 'auth',
    feature: 'drills',
    chrome: 'board',
    title: STR.nav.trainMasterMoves,
  },
  {
    path: ROUTES.trainPuzzles,
    Component: TrainingPuzzlesPage,
    layout: 'auth',
    feature: 'puzzles',
    title: STR.nav.trainPuzzles,
  },
  
  {
    path: ROUTES.puzzlesCatalog,
    Component: PuzzlesCatalogPage,
    layout: 'auth',
    feature: 'puzzles',
    title: STR.puzzles.catalogTitle,
  },
  
  {
    path: ROUTES.trainPickLegacy,
    Component: TrainingRoomPage,
    layout: 'auth',
    feature: 'training',
    title: STR.nav.trainDrills,
  },
  {
    path: ROUTES.analysis,
    Component: AnalysisPage,
    layout: 'auth',
    feature: 'analysis',
    chrome: 'board',
    
    nav: { id: 'analysis', label: STR.nav.analysis, icon: MagnifyingGlass, section: 'tools' },
  },
  
  {
    path: ROUTES.gameReview,
    Component: GameReviewPage,
    layout: 'auth',
    feature: 'gameReview',
    nav: {
      id: 'gameReview',
      label: STR.nav.gameReview,
      icon: ClipboardText,
      section: 'tools',
    },
  },
  
  {
    path: ROUTES.gameReviewAnalysis,
    Component: GameReviewAnalysisPage,
    layout: 'auth',
    feature: 'gameReview',
    chrome: 'board',
    title: STR.gameReview.title,
  },
  
  {
    path: ROUTES.editor,
    Component: EditorPage,
    layout: 'auth',
    feature: 'editor',
    chrome: 'board',
    nav: { id: 'editor', label: STR.nav.editor, icon: GridNine, section: 'tools' },
  },
  {
    path: ROUTES.playground,
    Component: PlaygroundPage,
    layout: 'auth',
    feature: 'playground',
    nav: { id: 'playground', label: STR.nav.playground, icon: Sword, section: 'tools' },
  },
  
  {
    path: ROUTES.playgroundBoss,
    Component: PlaygroundBossPage,
    layout: 'auth',
    feature: 'playground',
    chrome: 'board',
    title: STR.playground.title,
  },
  {
    path: ROUTES.catalog,
    Component: CatalogPage,
    layout: 'auth',
    feature: 'catalog',
    
    nav: {
      id: 'catalog',
      label: STR.nav.catalog,
      icon: Books,
      children: [
        {
          id: 'catalogCourses',
          href: catalogTabHref('courses'),
          label: STR.catalog.coursesTitle,
          icon: GraduationCap,
          feature: 'catalog',
        },
        {
          id: 'catalogIdeas',
          href: catalogTabHref('ideas'),
          label: STR.catalog.ideasTitle,
          icon: Lightbulb,
          feature: 'catalog',
        },
        {
          id: 'catalogGames',
          href: catalogTabHref('games'),
          label: STR.catalog.masterGamesTitle,
          icon: Crown,
          feature: 'catalog',
        },
      ],
    },
  },
  
  {
    path: ROUTES.studies,
    Component: StudiesPage,
    layout: 'auth',
    feature: 'studies',
    nav: { id: 'studies', label: STR.nav.studies, icon: Notebook },
  },
  
  {
    path: ROUTES.studyNew,
    Component: StudyNewPage,
    layout: 'auth',
    feature: 'studies',
    chrome: 'board',
    title: STR.studies.form.newTitle,
  },
  {
    path: ROUTES.studyEdit,
    Component: StudyEditPage,
    layout: 'auth',
    feature: 'studies',
    chrome: 'board',
    title: STR.studies.form.editTitle,
  },
  {
    path: ROUTES.study,
    Component: StudyPage,
    layout: 'auth',
    feature: 'studies',
    chrome: 'board',
    title: STR.studies.title,
  },
  {
    path: ROUTES.studyJoin,
    Component: StudyJoinPage,
    layout: 'auth',
    feature: 'studies',
    title: STR.studies.title,
  },
  {
    path: ROUTES.review,
    Component: ReviewPage,
    layout: 'auth',
    feature: 'review',
    nav: { id: 'review', label: STR.nav.review, icon: ArrowCounterClockwise },
  },
  {
    path: ROUTES.challenge,
    Component: ChallengePage,
    layout: 'auth',
    feature: 'challenge',
    chrome: 'board',
    
    title: STR.nav.challenge,
  },
  
  {
    path: ROUTES.challengeLegacy,
    Component: ChallengeRedirectPage,
    layout: 'auth',
    title: STR.nav.challenge,
  },
  {
    path: ROUTES.billing,
    Component: BillingPage,
    layout: 'auth',
    feature: 'billing',
    
    title: STR.nav.billing,
  },
  {
    path: ROUTES.stats,
    Component: StatsPage,
    layout: 'auth',
    feature: 'stats',
    nav: { id: 'stats', label: STR.nav.stats, icon: Pulse },
  },
  
  
  {
    path: ROUTES.profile,
    Component: ProfilePage,
    layout: 'auth',
    feature: 'profile',
    title: STR.profile.title,
  },
  {
    path: ROUTES.shop,
    Component: ShopPage,
    layout: 'auth',
    feature: 'shop',
    title: STR.gamification.shop.title,
  },
  {
    path: ROUTES.settings,
    Component: SettingsPage,
    layout: 'auth',
    feature: 'settings',
    
    chrome: 'board',
    
    
  },
  {
    path: ROUTES.feedback,
    Component: FeedbackPage,
    layout: 'auth',
    feature: 'feedback',
    nav: { id: 'feedback', label: STR.nav.feedback, icon: ChatCircleDots, section: 'tools' },
  },
  {
    
    path: ROUTES.reviewProgress,
    Component: ReviewProgressPage,
    layout: 'auth',
    feature: 'review',
    chrome: 'board',
    title: STR.nav.review,
  },
  {
    path: ROUTES.reviewPosition,
    Component: ReviewPositionPage,
    layout: 'auth',
    feature: 'review',
    chrome: 'board',
    title: STR.nav.review,
  },
  {
    
    path: ROUTES.reviewDrill,
    Component: ReviewDrillPage,
    layout: 'auth',
    feature: 'review',
    chrome: 'board',
    title: STR.review.repeatDrill,
  },
  {
    path: ROUTES.courseReview,
    Component: CourseReviewPage,
    layout: 'auth',
    feature: 'catalog',
    
    
    chrome: 'board-nav',
    
    sidebarNav: 'course',
    title: STR.courseReview.title,
  },
  {
    path: ROUTES.courseExplorer,
    Component: CourseExplorerPage,
    layout: 'auth',
    feature: 'catalog',
    
    chrome: 'board-nav',
    
    sidebarNav: 'course',
    title: STR.catalog.explorer.title,
  },
  {
    path: ROUTES.courseChapter,
    Component: CourseChapterPage,
    layout: 'auth',
    feature: 'catalog',
    
    chrome: 'board-nav',
    
    sidebarNav: 'course',
    title: STR.catalog.tabTitles.course,
  },
  {
    path: ROUTES.course,
    Component: CoursePage,
    layout: 'auth',
    feature: 'catalog',
    
    title: STR.catalog.tabTitles.course,
  },
  {
    path: ROUTES.catalogIdea,
    Component: CatalogIdeaPage,
    layout: 'auth',
    feature: 'catalog',
    
    chrome: 'board',
    title: STR.catalog.tabTitles.idea,
  },
  {
    path: ROUTES.catalogGame,
    Component: CatalogGamePage,
    layout: 'auth',
    feature: 'catalog',
    chrome: 'board',
    title: STR.catalog.tabTitles.game,
  },
  {
    path: ROUTES.drillRun,
    Component: DrillRunPage,
    layout: 'auth',
    feature: 'drills',
    chrome: 'board',
    title: STR.nav.trainDrills,
  },
  {
    path: ROUTES.puzzlesRun,
    Component: PuzzlesRunPage,
    layout: 'auth',
    feature: 'puzzles',
    chrome: 'board',
    title: STR.nav.trainPuzzles,
  },
  
  
  
  {
    path: ROUTES.tasks,
    Component: TasksPage,
    layout: 'auth',
    feature: 'plan',
    title: STR.tasks.title,
  },
  
  
  {
    path: ROUTES.planTask,
    Component: PlanTaskPage,
    layout: 'auth',
    feature: 'plan',
    chrome: 'board',
    title: STR.nav.dailyPlan,
  },
  
  
  
  {
    path: ROUTES.legalPrivacy,
    Component: LegalDocumentPage,
    layout: 'public',
    chrome: 'doc',
    title: LEGAL_DOC_TITLES.privacy,
  },
  {
    path: ROUTES.legalCookies,
    Component: LegalDocumentPage,
    layout: 'public',
    chrome: 'doc',
    title: LEGAL_DOC_TITLES.cookies,
  },
  {
    path: ROUTES.legalOffer,
    Component: LegalDocumentPage,
    layout: 'public',
    chrome: 'doc',
    title: LEGAL_DOC_TITLES.offer,
  },
  {
    path: ROUTES.legalConsentFeedback,
    Component: LegalDocumentPage,
    layout: 'public',
    chrome: 'doc',
    title: LEGAL_DOC_TITLES.feedbackConsent,
  },
  {
    path: ROUTES.legalConsentOrder,
    Component: LegalDocumentPage,
    layout: 'public',
    chrome: 'doc',
    title: LEGAL_DOC_TITLES.orderConsent,
  },
  {
    path: ROUTES.legalConsentAdvertising,
    Component: LegalDocumentPage,
    layout: 'public',
    chrome: 'doc',
    title: LEGAL_DOC_TITLES.advertisingConsent,
  },
  {
    path: ROUTES.legalConsentPromotion,
    Component: LegalDocumentPage,
    layout: 'public',
    chrome: 'doc',
    title: LEGAL_DOC_TITLES.promotionConsent,
  },
];
