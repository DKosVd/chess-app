import { usePrefersDark } from '@/features/theme/hooks/use-prefers-dark';
import { useThemeStore } from '@/features/theme/hooks/theme-store';
import { resolveTheme, type ResolvedTheme } from '@/features/theme/utils/theme-mode';


export function useResolvedTheme(): ResolvedTheme {
  const choice = useThemeStore((state) => state.choice);
  const prefersDark = usePrefersDark();
  return resolveTheme(choice, prefersDark);
}
