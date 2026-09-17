import { Link, useLocation, useRoute } from 'wouter';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { RouteLoading } from '@/components/route-loading';
import type { DrillKind } from '@/api/drills';
import { cn } from '@/lib/cn';
import { ROUTES } from '@/routes';
import { STR } from '@/ui/strings';
import { drillRunHref, IMPLEMENTED_DRILL_MODES, parseDrillKind } from '@/features/drills/constants';
import { DrillNotice } from '@/features/drills/drill-notice';
import type { DrillSettingId } from '@/features/drills/drill-settings';
import { useDrillSetup } from '@/features/drills/use-drill-setup';




function DrillKindHeader({ kind }: { kind: DrillKind }) {
  const about = STR.drills.kindAbout[kind];
  return (
    <div className="max-w-2xl">
      <h1 className="text-[26px] leading-tight font-semibold tracking-[-0.02em] text-ink">
        {STR.drills.kinds[kind]}
      </h1>
      <dl className="mt-4 flex flex-col gap-3 text-sm">
        <div className="flex flex-col gap-0.5">
          <dt className="font-medium text-ink">{STR.drills.aboutWhat}</dt>
          <dd className="text-ink-2">{about.what}</dd>
        </div>
        <div className="flex flex-col gap-0.5">
          <dt className="font-medium text-ink">{STR.drills.aboutHow}</dt>
          <dd className="text-ink-2">{about.how}</dd>
        </div>
        <div className="flex flex-col gap-0.5">
          <dt className="font-medium text-ink">{STR.drills.aboutTrain}</dt>
          <dd className="text-ink-2">{about.train}</dd>
        </div>
      </dl>
    </div>
  );
}


function DrillKindBody({ kind }: { kind: DrillKind }) {
  const [, navigate] = useLocation();
  const {
    mode,
    setMode,
    axis,
    settings,
    showModes,
    opening,
    setOpening,
    player,
    setPlayer,
    filter,
    hasFilter,
    clearFilter,
  } = useDrillSetup(kind);

  return (
    <Card className="max-w-2xl">
      <CardHeader>
        <CardTitle>{STR.drills.setupTitle}</CardTitle>
        <CardDescription>
          {axis
            ? `${STR.drills.rating}: ${axis.rating} · ${axis.games} ${STR.drills.axisGames}`
            : STR.drills.rating}
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-5">
        {showModes ? (
          <div className="flex flex-col gap-2.5">
            <p className="text-sm font-medium text-ink">{STR.drills.modeLabel}</p>
            <div role="group" aria-label={STR.drills.modeLabel} className="flex flex-wrap gap-2">
              {IMPLEMENTED_DRILL_MODES.map((value) => (
                <button
                  key={value}
                  type="button"
                  aria-pressed={mode === value}
                  onClick={() => setMode(value)}
                  className={cn(
                    'rounded-md border px-3 py-1.5 text-sm transition-colors',
                    mode === value
                      ? 'border-accent bg-accent text-accent-ink'
                      : 'border-border-strong bg-surface-2 text-ink-2 hover:text-ink',
                  )}
                >
                  {STR.drills.modes[value]}
                </button>
              ))}
            </div>
          </div>
        ) : null}

        
        {settings.specs.length > 0 ? (
          <div className="flex flex-col gap-4">
            <p className="text-sm font-medium text-ink">{STR.drills.settingsTitle}</p>
            {settings.specs.map((spec) => {
              const text = STR.drills.settings[spec.id];
              const value = settings.valueOf(spec.id as DrillSettingId);
              return (
                <div key={spec.id} className="flex flex-col gap-2">
                  <p className="text-sm text-ink">{text.label}</p>
                  <div role="group" aria-label={text.label} className="flex flex-wrap gap-2">
                    {spec.options.map((option) => (
                      <button
                        key={option}
                        type="button"
                        aria-pressed={value === option}
                        onClick={() => settings.set(spec.id as DrillSettingId, option)}
                        className={cn(
                          'rounded-md border px-3 py-1.5 text-sm transition-colors',
                          value === option
                            ? 'border-accent bg-accent text-accent-ink'
                            : 'border-border-strong bg-surface-2 text-ink-2 hover:text-ink',
                        )}
                      >
                        {text.options[option as keyof typeof text.options]}
                      </button>
                    ))}
                  </div>
                  <p className="text-xs text-ink-3">{text.hint}</p>
                </div>
              );
            })}
          </div>
        ) : null}

        
        <div className="flex flex-col gap-2.5">
          <p className="text-sm font-medium text-ink">{STR.drills.filterLabel}</p>
          <div className="flex flex-wrap gap-3">
            <label className="flex flex-col gap-1.5 text-xs text-ink-3">
              {STR.drills.filterOpening}
              <Input
                value={opening}
                onChange={(event) => setOpening(event.target.value)}
                placeholder={STR.drills.filterOpeningPlaceholder}
                className="w-56"
              />
            </label>
            <label className="flex flex-col gap-1.5 text-xs text-ink-3">
              {STR.drills.filterPlayer}
              <Input
                value={player}
                onChange={(event) => setPlayer(event.target.value)}
                placeholder={STR.drills.filterPlayerPlaceholder}
                className="w-56"
              />
            </label>
          </div>
          <p className="text-xs text-ink-3">{STR.drills.filterHint}</p>
          {hasFilter ? (
            <button
              type="button"
              onClick={clearFilter}
              className="self-start text-xs text-ink-3 transition-colors hover:text-ink"
            >
              {STR.drills.filterClear}
            </button>
          ) : null}
        </div>

        <div className="flex items-center gap-3">
          <Button type="button" onClick={() => navigate(drillRunHref(kind, mode, filter))}>
            {STR.drills.start}
          </Button>
          <Link
            href={ROUTES.trainingRoom}
            className="text-xs text-ink-3 transition-colors hover:text-ink"
          >
            {STR.drills.backToHub}
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}


export function DrillKindPage() {
  const [match, params] = useRoute(ROUTES.drillKind);
  const kind = match ? parseDrillKind(params?.kind) : null;

  if (!match) return <RouteLoading />;
  if (!kind)
    return (
      <div className="py-4 sm:py-6">
        <DrillNotice text={STR.drills.unknownKind} />
      </div>
    );

  return (
    <div className="flex flex-col gap-6 py-4 sm:py-6">
      <DrillKindHeader kind={kind} />
      <DrillKindBody kind={kind} />
    </div>
  );
}
