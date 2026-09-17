import { STR } from '@/ui/strings';


export function budgetLabel(code: string | undefined): string | undefined {
  if (!code) return undefined;
  const options = STR.onboarding.budgetOptions as Record<string, string>;
  return options[code] ?? code;
}
