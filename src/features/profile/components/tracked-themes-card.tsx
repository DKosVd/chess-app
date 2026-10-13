import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import type { ThemeRating } from '@/api/profile';
import { pluralForm } from '@/lib/plural';
import { STR } from '@/ui/strings';
import { useTrackedThemes } from '@/features/profile/hooks/use-tracked-themes';


function ThemeRow({
  theme,
  checked,
  disabled,
  onToggle,
}: {
  theme: ThemeRating;
  checked: boolean;
  disabled: boolean;
  onToggle: () => void;
}) {
  const label = theme.name ?? theme.code ?? STR.profile.themesFallback;

  return (
    <li className="flex items-center justify-between gap-3 rounded-md border border-border px-3 py-2">
      <span className="flex flex-col">
        <span className="text-sm font-medium text-ink">{label}</span>
        <span className="text-xs text-ink-2">
          {STR.profile.labels.rating}:{' '}
          <span className="tabular-nums">{Math.round(theme.rating)}</span>
        </span>
      </span>
      <Switch checked={checked} disabled={disabled} onCheckedChange={onToggle} aria-label={label} />
    </li>
  );
}


function TrackedThemesHeader() {
  return (
    <CardHeader>
      <CardTitle>{STR.profile.themesTitle}</CardTitle>
      <CardDescription>{STR.profile.themesHint}</CardDescription>
    </CardHeader>
  );
}


function TrackedThemesBody() {
  const { themes, tracked, toggle, isPending, isError, limitHit } = useTrackedThemes();
  
  const selected = new Set(tracked);

  if (themes.length === 0) {
    return (
      <CardContent>
        <p className="text-sm text-ink-2">{STR.profile.themesEmpty}</p>
      </CardContent>
    );
  }

  return (
    <CardContent className="flex flex-col gap-3">
      <ul aria-busy={isPending} className="flex flex-col gap-2">
        {themes.map((theme) => (
          <ThemeRow
            key={theme.themeId}
            theme={theme}
            checked={selected.has(theme.themeId)}
            disabled={isPending}
            onToggle={() => toggle(theme.themeId)}
          />
        ))}
      </ul>

      
      <p role="status" className="text-xs text-ink-2">
        {isPending
          ? STR.profile.themesSaving
          : `${tracked.length} ${pluralForm(tracked.length, STR.profile.themesCount)}`}
      </p>
      {limitHit ? (
        <p role="alert" className="text-xs text-miss-text">
          {STR.profile.themesLimit}
        </p>
      ) : null}
      {isError ? (
        <p role="alert" className="text-xs text-miss-text">
          {STR.profile.themesError}
        </p>
      ) : null}
    </CardContent>
  );
}


export function TrackedThemesCard() {
  return (
    <Card>
      <TrackedThemesHeader />
      <TrackedThemesBody />
    </Card>
  );
}
