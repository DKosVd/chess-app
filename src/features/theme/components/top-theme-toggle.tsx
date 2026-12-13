import { TopMoonIcon, TopSunIcon } from '@/features/shell/components/top-bar-icons';
import { usePrefersDark } from '@/features/theme/hooks/use-prefers-dark';
import { useThemeStore } from '@/features/theme/hooks/theme-store';
import { cn } from '@/lib/cn';
import { STR } from '@/ui/strings';


export function TopThemeToggle() {
  const choice = useThemeStore((state) => state.choice);
  const setChoice = useThemeStore((state) => state.setChoice);
  const prefersDark = usePrefersDark();
  const dark = choice === 'system' ? prefersDark : choice === 'dark';

  const options = [
    { value: 'light' as const, label: STR.theme.light, Icon: TopSunIcon, active: !dark },
    { value: 'dark' as const, label: STR.theme.dark, Icon: TopMoonIcon, active: dark },
  ];

  return (
    <div
      role="group"
      aria-label={STR.theme.label}
      className="flex shrink-0 items-center gap-1 rounded-full bg-accent-soft px-[5px] py-[5px]"
    >
      {options.map(({ value, label, Icon, active }) => (
        <button
          key={value}
          type="button"
          aria-pressed={active}
          aria-label={label}
          title={label}
          onClick={() => setChoice(value)}
          className={cn(
            'grid size-[34px] place-items-center rounded-full transition-colors focus-visible:ring-2 focus-visible:ring-accent-edge focus-visible:outline-none',
            active
              ? 'bg-[color:color-mix(in_srgb,var(--accent-text)_32%,transparent)] text-ink'
              : 'text-ink-2 hover:text-ink',
          )}
        >
          <Icon aria-hidden="true" className="size-6" />
        </button>
      ))}
    </div>
  );
}
