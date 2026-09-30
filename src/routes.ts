
export const ROUTES = {
  home: '/',
  login: '/login',
  register: '/register',
  onboardingFree: '/onboarding/free',
  trainingRoom: '/training-room',
  
  trainDrills: '/training-room/drills',
  trainPuzzles: '/training-room/puzzles',
  
  puzzlesCatalog: '/training-room/puzzles/catalog',
  
  trainPickLegacy: '/training-room/pick',
  
  analysis: '/analysis',
  drillKind: '/drills/:kind',
  drillRun: '/drills/:kind/run',
  review: '/review',
  reviewPosition: '/review/:positionId',
  challenge: '/challenge',
  
  puzzlesRun: '/puzzles/:angle',
  
  theme: '/training-room/theme/:themeId',
  billing: '/billing',
  profile: '/profile',
  settings: '/settings',
  
  catalog: '/catalog',
  course: '/catalog/courses/:id',
  
  catalogIdea: '/catalog/ideas/:id',
  catalogGame: '/catalog/games/:id',
  stats: '/stats',
  
  playground: '/playground',
  playgroundBoss: '/playground/:bossId',
  
  forbidden: '/403',
} as const;
