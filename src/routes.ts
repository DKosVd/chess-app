
export const ROUTES = {
  home: '/',
  login: '/login',
  register: '/register',
  onboardingFree: '/onboarding/free',
  trainingRoom: '/training-room',
  
  analysis: '/analysis',
  drillKind: '/drills/:kind',
  drillRun: '/drills/:kind/run',
  review: '/review',
  reviewPosition: '/review/:positionId',
  challenge: '/challenge',
  billing: '/billing',
  settings: '/settings',
  
  catalog: '/catalog',
  course: '/catalog/courses/:id',
  stats: '/stats',
} as const;
