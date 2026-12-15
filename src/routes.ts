
export const ROUTES = {
  home: '/',
  login: '/login',
  register: '/register',
  forgotPassword: '/forgot-password',
  resetPassword: '/reset-password',
  onboardingFree: '/onboarding/free',
  trainingRoom: '/training-room',
  
  trainDrills: '/training-room/drills',
  
  trainMasterMoves: '/training-room/master-moves',
  trainPuzzles: '/training-room/puzzles',
  
  challenge: '/training-room/challenge',
  
  puzzlesCatalog: '/training-room/puzzles/catalog',
  
  trainPickLegacy: '/training-room/pick',
  
  challengeLegacy: '/challenge',
  
  events: '/events',
  event: '/events/:eventId',
  eventLevel: '/events/:eventId/levels/:levelId',
  
  analysis: '/analysis',
  
  gameReview: '/game-review',
  
  gameReviewAnalysis: '/game-review/analysis',
  
  editor: '/editor',
  drillRun: '/drills/:kind/run',
  review: '/review',
  
  reviewProgress: '/review/progress',
  reviewPosition: '/review/:positionId',
  
  reviewDrill: '/review/drill/:drillItemId',
  
  puzzlesRun: '/puzzles/:angle',
  
  planTask: '/training-room/task/:positionId',
  
  tasks: '/training-room/task',
  billing: '/billing',
  profile: '/profile',
  shop: '/shop',
  feedback: '/feedback',
  settings: '/settings',
  
  studies: '/studies',
  studyNew: '/studies/new',
  study: '/studies/:id',
  studyEdit: '/studies/:id/edit',
  studyJoin: '/s/:token',
  
  catalog: '/catalog',
  course: '/catalog/courses/:id',
  
  courseReview: '/catalog/courses/:id/review',
  
  courseChapter: '/catalog/courses/:id/chapters/:chapterId',
  
  courseExplorer: '/catalog/courses/:id/explorer',
  
  catalogIdea: '/catalog/ideas/:id',
  catalogGame: '/catalog/games/:id',
  stats: '/stats',
  
  playground: '/playground',
  playgroundBoss: '/playground/:bossId',
  
  legalPrivacy: '/legal/privacy',
  legalCookies: '/legal/cookies',
  legalOffer: '/legal/offer',
  legalConsentFeedback: '/legal/consents/feedback',
  legalConsentOrder: '/legal/consents/order',
  legalConsentAdvertising: '/legal/consents/advertising',
  legalConsentPromotion: '/legal/consents/promotion',
  
  forbidden: '/403',
} as const;
