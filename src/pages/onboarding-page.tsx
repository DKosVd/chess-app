import type { ReactNode } from 'react';
import { Link } from 'wouter';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useOnboardingForm } from '@/features/onboarding/use-onboarding-form';
import {
  GOAL_CUSTOM,
  GOAL_PRESETS,
  RATING_MAX,
  RATING_MIN,
  RATING_SOURCES,
  TIME_BUDGETS,
  type GoalPreset,
  type RatingSource,
  type TimeBudget,
} from '@/features/onboarding/constants';
import { cn } from '@/lib/cn';
import { ROUTES } from '@/routes';
import { STR } from '@/ui/strings';


function SectionTitle({ children }: { children: ReactNode }) {
  return <p className="text-sm font-medium text-ink">{children}</p>;
}


function OptionChip({
  selected,
  onClick,
  children,
}: {
  selected: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onClick}
      className={cn(
        'rounded-md border px-3 py-2 text-sm transition-colors',
        selected
          ? 'border-primary bg-primary text-ink-on-primary'
          : 'border-border-strong bg-surface-2 text-ink-muted hover:border-border-strong hover:text-ink',
      )}
    >
      {children}
    </button>
  );
}

function FieldError({ children }: { children: ReactNode }) {
  return (
    <p role="alert" className="text-sm text-danger">
      {children}
    </p>
  );
}


function OnboardingBody() {
  const {
    register,
    onSubmit,
    errors,
    isSubmitting,
    serverError,
    setValue,
    noRating,
    selectedSource,
    selectedBudget,
    selectedGoal,
  } = useOnboardingForm();

  const ratingError = errors.reportedRating?.message;
  const sourceError = errors.ratingSource?.message;

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-7">
      
      <section className="flex flex-col gap-3" aria-labelledby="ob-rating-title">
        <SectionTitle>{STR.onboarding.ratingTitle}</SectionTitle>
        <p className="-mt-1 text-sm text-ink-muted">{STR.onboarding.ratingHint}</p>

        <label className="flex w-fit items-center gap-2 text-sm text-ink-muted">
          <input
            type="checkbox"
            className="size-4 accent-[var(--primary)]"
            {...register('noRating')}
          />
          {STR.onboarding.noRating}
        </label>

        {!noRating && (
          <div className="flex flex-col gap-3">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="ob-rating">{STR.onboarding.ratingLabel}</Label>
              <Input
                id="ob-rating"
                type="number"
                inputMode="numeric"
                min={RATING_MIN}
                max={RATING_MAX}
                step={1}
                placeholder={STR.onboarding.ratingPlaceholder}
                aria-invalid={ratingError ? true : undefined}
                className="tabular"
                {...register('reportedRating')}
              />
              {ratingError && <FieldError>{ratingError}</FieldError>}
            </div>

            <div className="flex flex-col gap-1.5">
              <Label>{STR.onboarding.sourceLabel}</Label>
              <div className="flex flex-wrap gap-2">
                {RATING_SOURCES.map((source) => (
                  <OptionChip
                    key={source}
                    selected={selectedSource === source}
                    onClick={() => setValue('ratingSource', source as RatingSource)}
                  >
                    {STR.onboarding.sourceOptions[source]}
                  </OptionChip>
                ))}
              </div>
              {sourceError && <FieldError>{sourceError}</FieldError>}
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="ob-target">{STR.onboarding.targetLabel}</Label>
              <Input
                id="ob-target"
                type="number"
                inputMode="numeric"
                min={RATING_MIN}
                max={RATING_MAX}
                step={1}
                placeholder={STR.onboarding.ratingPlaceholder}
                className="tabular max-w-44"
                {...register('targetRating')}
              />
            </div>
          </div>
        )}
      </section>

      
      <section className="flex flex-col gap-2.5" aria-labelledby="ob-budget-title">
        <SectionTitle>{STR.onboarding.budgetTitle}</SectionTitle>
        <div className="flex flex-wrap gap-2">
          {TIME_BUDGETS.map((budget) => (
            <OptionChip
              key={budget}
              selected={selectedBudget === budget}
              onClick={() => setValue('timeBudget', budget as TimeBudget)}
            >
              {STR.onboarding.budgetOptions[budget]}
            </OptionChip>
          ))}
        </div>
        {errors.timeBudget?.message && <FieldError>{errors.timeBudget.message}</FieldError>}
      </section>

      
      <section className="flex flex-col gap-2.5" aria-labelledby="ob-goal-title">
        <SectionTitle>{STR.onboarding.goalTitle}</SectionTitle>
        <div className="flex flex-wrap gap-2">
          {GOAL_PRESETS.map((goal) => (
            <OptionChip
              key={goal}
              selected={selectedGoal === goal}
              onClick={() => setValue('goalPreset', goal as GoalPreset)}
            >
              {STR.onboarding.goalPresets[goal]}
            </OptionChip>
          ))}
          <OptionChip
            selected={selectedGoal === GOAL_CUSTOM}
            onClick={() => setValue('goalPreset', GOAL_CUSTOM)}
          >
            {STR.onboarding.goalCustom}
          </OptionChip>
        </div>
        {selectedGoal === GOAL_CUSTOM && (
          <Input
            placeholder={STR.onboarding.goalCustomPlaceholder}
            aria-invalid={errors.goalText ? true : undefined}
            {...register('goalText')}
          />
        )}
        {errors.goalText?.message && <FieldError>{errors.goalText.message}</FieldError>}
      </section>

      
      <section className="flex flex-col gap-2.5" aria-labelledby="ob-nicks-title">
        <SectionTitle>{STR.onboarding.nicksTitle}</SectionTitle>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="ob-chesscom">{STR.onboarding.chessComNickLabel}</Label>
            <Input
              id="ob-chesscom"
              type="text"
              autoComplete="off"
              placeholder="mashachess"
              {...register('chessComNick')}
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="ob-lichess">{STR.onboarding.lichessNickLabel}</Label>
            <Input
              id="ob-lichess"
              type="text"
              autoComplete="off"
              placeholder="masha"
              {...register('lichessNick')}
            />
          </div>
        </div>
      </section>

      {serverError && <FieldError>{serverError}</FieldError>}

      <Button type="submit" size="lg" className="w-full sm:w-auto" disabled={isSubmitting}>
        {isSubmitting ? STR.common.loading : STR.onboarding.submit}
      </Button>
    </form>
  );
}


export function OnboardingPage() {
  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-6 py-6 sm:py-10">
      <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
        <section className="max-w-xl">
          <p className="font-mono text-xs tracking-[0.22em] text-ink-faint uppercase">
            {STR.onboarding.kicker}
          </p>
          <h1 className="mt-3 text-2xl font-semibold tracking-tight sm:text-3xl">
            {STR.onboarding.title}
          </h1>
          <p className="mt-2 text-base text-ink-muted">{STR.onboarding.lead}</p>
        </section>
        <Link
          href={ROUTES.home}
          className="shrink-0 text-sm text-ink-muted underline-offset-4 hover:text-ink hover:underline"
        >
          {STR.onboarding.skip}
        </Link>
      </div>

      <Card>
        <CardContent className="p-6 sm:p-8">
          <OnboardingBody />
        </CardContent>
      </Card>
    </div>
  );
}
