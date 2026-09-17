import { useThemeStore } from '@/features/theme/theme-store';
import { THEME_CHOICES, type ThemeChoice } from '@/features/theme/theme-mode';
import { cn } from '@/lib/cn';
import { STR } from '@/ui/strings';


const SHORT: Record<ThemeChoice, string> = {
  system: STR.theme.short.system,
  paper: STR.theme.short.paper,
  negative: STR.theme.short.negative,
};

const FULL: Record<ThemeChoice, string> = {
  system: STR.theme.system,
  paper: STR.theme.paper,
  negative: STR.theme.negative,
};

export function ThemeSwitch({ className }: { className?: string }) {
  
  
  const choice = useThemeStore((state) => state.choice);
  const setChoice = useThemeStore((state) => state.setChoice);

  return (
    <div
      role="group"
      aria-label={STR.theme.label}
      className={cn('flex items-stretch border border-rule-strong', className)}
    >
      {THEME_CHOICES.map((value) => {
        const isActive = value === choice;
        return (
          <button
            key={value}
            type="button"
            aria-pressed={isActive}
            title={FULL[value]}
            onClick={() => setChoice(value)}
            className={cn(
              'plate border-l border-rule-strong px-2 py-1 text-[0.6875rem] leading-none font-bold',
              'transition-colors first:border-l-0',
              isActive ? 'bg-ink text-paper' : 'text-ink-3 hover:bg-paper-2 hover:text-ink',
            )}
          >
            {SHORT[value]}
          </button>
        );
      })}
    </div>
  );
}
