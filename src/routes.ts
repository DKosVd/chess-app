
export const ROUTES = {
  home: '/',
  login: '/login',
  register: '/register',
  onboardingFree: '/onboarding/free',
  trainingRoom: '/training-room',
  review: '/review',
  reviewPosition: '/review/:positionId',
  challenge: '/challenge',
  billing: '/billing',
  settings: '/settings',
  
  catalog: '/catalog',
  course: '/catalog/courses/:id',
  diagnostic: '/diagnostic',
  stats: '/stats',
} as const;
