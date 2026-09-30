import { Link, useLocation, useRoute } from 'wouter';
import { Check, Lightbulb, MoveUpRight, Target } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import type { DrillKind } from '@/api/drills';
import { cn } from '@/lib/cn';
import { ROUTES } from '@/routes';
import { STR } from '@/ui/strings';
import {
  DRILL_FILTER_MAX_LENGTH,
  DRILL_KIND_ICONS,
  EDITORIAL_DRILL_KINDS,
  IMPLEMENTED_DRILL_MODES,
  drillRunHref,
  ecoFamilyLabel,
  parseDrillKind,
  stormTimeLimitSeconds,
} from '@/features/drills/constants';
import { DrillNotice } from '@/features/drills/drill-notice';
import { EcoFilter } from '@/features/drills/eco-filter';
import type { DrillSettingId } from '@/features/drills/drill-settings';
import { useDrillSetup } from '@/features/drills/use-drill-setup';




const FILTER_INPUT_ID = 'drill-filter';
const FILTER_HINT_ID = 'drill-filter-hint';


const HOW_STEP_ICONS = {
  position: Target,
  answer: MoveUpRight,
  review: Lightbulb,
} as const;


function FilterChip({ text }: { text: string }) {
  return (
    <span className="rounded-full border border-border-strong bg-surface-2 px-2 py-0.5 text-xs text-ink-2">
      {text}
    </span>
  );
}


function DrillKindHeader({ kind }: { kind: DrillKind }) {
  const Icon = DRILL_KIND_ICONS[kind];
  const editorial = EDITORIAL_DRILL_KINDS.has(kind);

  return (
    <header className="flex items-start gap-4">
      <span
        aria-hidden="true"
        className="grid size-12 shrink-0 place-items-center rounded-xl bg-surface-2 text-ink-2"
      >
        <Icon className="size-6" />
      </span>
      <div className="flex min-w-0 flex-col gap-1">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <h1 className="text-[26px] leading-tight font-semibold tracking-[-0.02em] text-ink">
            {STR.drills.kinds[kind]}
          </h1>
          {editorial ? <Badge size="md">{STR.drills.editorialBadge}</Badge> : null}
        </div>
        <p className="text-sm text-ink-2">{STR.drills.kindSummary[kind]}</p>
      </div>
    </header>
  );
}


function DrillKindHow({ kind }: { kind: DrillKind }) {
  const how = STR.drills.kindHow[kind];
  const steps = [
    { id: 'position', text: how.position },
    { id: 'answer', text: how.answer },
    { id: 'review', text: how.review },
  ] as const;

  return (
    <section className="flex flex-col gap-3">
      <h2 className="text-[15px] leading-tight font-semibold tracking-[-0.01em] text-ink">
        {STR.drills.howTitle}
      </h2>
      
      <ol className="grid gap-3 sm:grid-cols-3">
        {steps.map((step) => {
          const Icon = HOW_STEP_ICONS[step.id];
          return (
            <li
              key={step.id}
              className="flex flex-col gap-2 sm:rounded-lg sm:border sm:border-border sm:bg-surface sm:p-3.5"
            >
              <span className="flex items-center gap-2">
                <Icon aria-hidden="true" className="size-4 shrink-0 text-ink-3" />
                <span className="text-sm font-medium text-ink">{STR.drills.howSteps[step.id]}</span>
              </span>
              <span className="text-[13px] text-ink-2">{step.text}</span>
            </li>
          );
        })}
      </ol>
      <div className="flex flex-col gap-2 rounded-lg bg-surface-2 px-3 py-2.5 text-[13px] text-ink-2">
        <p className="flex items-start gap-2">
          <Check aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-ink-3" />
          <span>{how.verdict}</span>
        </p>
        <p className="pl-6">
          <span className="font-medium text-ink">{STR.drills.aboutTrain}: </span>
          {how.train}
        </p>
      </div>
    </section>
  );
}


function DrillKindSetupHeader() {
  return (
    <CardHeader>
      <CardTitle>{STR.drills.setupTitle}</CardTitle>
    </CardHeader>
  );
}


function DrillKindBody({ kind }: { kind: DrillKind }) {
  const [, navigate] = useLocation();
  const {
    mode,
    setMode,
    stats,
    settings,
    showModes,
    query,
    setQuery,
    eco,
    setEco,
    filter,
    hasFilter,
    clearFilter,
  } = useDrillSetup(kind);

  
  
  
  const stormHint = stormTimeLimitSeconds(kind)
    ? STR.drills.modeHints.stormTimed
    : STR.drills.modeHints.stormUntimed;

  return (
    <>
      
      <p className="text-sm text-ink-2">
        {stats && stats.attempted > 0
          ? `${STR.drills.solved} ${stats.correct} ${STR.drills.ofTotal} ${stats.attempted} · ${STR.drills.accuracy} ${stats.percentCorrect}%`
          : STR.drills.noAttemptsYet}
      </p>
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
                  'min-h-11 rounded-md border px-3 py-1.5 text-sm transition-colors',
                  mode === value
                    ? 'border-accent bg-accent-soft text-ink'
                    : 'border-border-strong bg-surface-2 text-ink-2 hover:text-ink',
                )}
              >
                {STR.drills.modes[value]}
              </button>
            ))}
          </div>
          
          <p className="max-w-md text-xs text-ink-2">
            {mode === 'storm' ? stormHint : STR.drills.modeHints.single}
          </p>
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
                        'min-h-11 rounded-md border px-3 py-1.5 text-sm transition-colors',
                        value === option
                          ? 'border-accent bg-accent-soft text-ink'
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

      
      <form
        className="flex flex-col gap-5"
        onSubmit={(event) => {
          event.preventDefault();
          navigate(drillRunHref(kind, mode, filter));
        }}
      >
        
        <p className="text-sm font-medium text-ink">{STR.drills.filterTitle}</p>

        <div className="flex flex-col gap-2.5">
          <label htmlFor={FILTER_INPUT_ID} className="text-sm font-medium text-ink">
            {STR.drills.filterLabel}
          </label>
          <Input
            id={FILTER_INPUT_ID}
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={STR.drills.filterPlaceholder}
            maxLength={DRILL_FILTER_MAX_LENGTH}
            autoComplete="off"
            spellCheck={false}
            aria-describedby={FILTER_HINT_ID}
            className="w-full max-w-md"
          />
          <p id={FILTER_HINT_ID} className="max-w-md text-xs text-ink-2">
            {STR.drills.filterHint}
          </p>
        </div>

        <EcoFilter value={eco} onChange={setEco} />

        
        {hasFilter ? (
          <div className="flex flex-wrap items-center gap-2">
            {filter.q ? <FilterChip text={filter.q} /> : null}
            {filter.eco ? <FilterChip text={ecoFamilyLabel(filter.eco)} /> : null}
            <button
              type="button"
              onClick={clearFilter}
              className="inline-flex min-h-11 items-center text-xs text-ink-2 transition-colors hover:text-ink"
            >
              {STR.drills.filterClear}
            </button>
          </div>
        ) : null}
      </form>

      <div className="flex items-center gap-3">
        <Button type="button" onClick={() => navigate(drillRunHref(kind, mode, filter))}>
          {STR.drills.start}
        </Button>
        <Link
          href={ROUTES.trainingRoom}
          className={cn(
            'inline-flex min-h-11 items-center text-xs text-ink-3 transition-colors hover:text-ink',
          )}
        >
          {STR.drills.backToHub}
        </Link>
      </div>
    </>
  );
}


function DrillKindSetup({ kind }: { kind: DrillKind }) {
  return (
    <Card>
      <DrillKindSetupHeader />
      <CardContent className="flex flex-col gap-5">
        <DrillKindBody kind={kind} />
      </CardContent>
    </Card>
  );
}


export function DrillKindPage() {
  const [match, params] = useRoute(ROUTES.drillKind);
  const kind = match ? parseDrillKind(params?.kind) : null;

  if (!match) return null;
  if (!kind)
    return (
      <div className="py-4 sm:py-6">
        <DrillNotice text={STR.drills.unknownKind} />
      </div>
    );

  return (
    <div className="flex max-w-3xl flex-col gap-6 py-4 sm:py-6">
      <DrillKindHeader kind={kind} />
      <DrillKindHow kind={kind} />
      <DrillKindSetup kind={kind} />
    </div>
  );
}
