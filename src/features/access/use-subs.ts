import type { Subs } from './access';


const MOCK_SUBS: Subs = { active: true, plan: null };


export function useSubs(): Subs {
  return MOCK_SUBS;
}
