import { STR } from '@/ui/strings';


export function homeHeading(displayName?: string | null): string {
  const name = displayName?.trim();
  return name ? STR.home.greeting.replace('{name}', name) : STR.home.title;
}
