import type { ReactNode } from 'react';
import { Link } from 'wouter';
import { Button, buttonVariants } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useOnboardingForm } from '@/features/onboarding/hooks/use-onboarding-form';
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


function SectionTitle({ id, children }: { id: string; children: ReactNode }) {
  return (
    <h2 id={id} className="text-sm font-medium text-ink">
      {children}
    </h2>
  );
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
        'inline-flex min-h-11 items-center rounded-md border px-3.5 text-sm font-medium transition-colors',
        selected
          ? 'border-accent bg-accent text-accent-ink'
          : 'border-border-strong bg-surface-2 text-ink-2 hover:bg-surface-3 hover:text-ink',
      )}
    >
      {children}
    </button>
  );
}


function FieldError({ id, children }: { id: string; children: ReactNode }) {
  return (
    <p id={id} role="alert" className="text-sm text-miss-text">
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
        <SectionTitle id="ob-rating-title">{STR.onboarding.ratingTitle}</SectionTitle>
        <p className="-mt-1 text-sm text-ink-2">{STR.onboarding.ratingHint}</p>

        <label className="flex w-fit items-center gap-2 text-sm text-ink-2">
          <input
            type="checkbox"
            className="size-4 accent-[var(--accent)]"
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
                aria-describedby={ratingError ? 'ob-rating-error' : undefined}
                className="figure"
                {...register('reportedRating')}
              />
              {ratingError && <FieldError id="ob-rating-error">{ratingError}</FieldError>}
            </div>

            <div className="flex flex-col gap-1.5">
              <Label>{STR.onboarding.sourceLabel}</Label>
              <div
                className="flex flex-wrap gap-2"
                role="group"
                aria-label={STR.onboarding.sourceLabel}
              >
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
              {sourceError && <FieldError id="ob-source-error">{sourceError}</FieldError>}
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
                className="figure max-w-44"
                {...register('targetRating')}
              />
            </div>
          </div>
        )}
      </section>

      
      <section className="flex flex-col gap-2.5" aria-labelledby="ob-budget-title">
        <SectionTitle id="ob-budget-title">{STR.onboarding.budgetTitle}</SectionTitle>
        <div className="flex flex-wrap gap-2" role="group" aria-label={STR.onboarding.budgetTitle}>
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
        {errors.timeBudget?.message && (
          <FieldError id="ob-budget-error">{errors.timeBudget.message}</FieldError>
        )}
      </section>

      
      <section className="flex flex-col gap-2.5" aria-labelledby="ob-goal-title">
        <SectionTitle id="ob-goal-title">{STR.onboarding.goalTitle}</SectionTitle>
        <div className="flex flex-wrap gap-2" role="group" aria-label={STR.onboarding.goalTitle}>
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
            aria-describedby={errors.goalText ? 'ob-goal-error' : undefined}
            {...register('goalText')}
          />
        )}
        {errors.goalText?.message && (
          <FieldError id="ob-goal-error">{errors.goalText.message}</FieldError>
        )}
      </section>

      
      <section className="flex flex-col gap-2.5" aria-labelledby="ob-nicks-title">
        <SectionTitle id="ob-nicks-title">{STR.onboarding.nicksTitle}</SectionTitle>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="ob-chesscom">{STR.onboarding.chessComNickLabel}</Label>
            <Input
              id="ob-chesscom"
              type="text"
              autoComplete="off"
              placeholder={STR.onboarding.chessComNickPlaceholder}
              {...register('chessComNick')}
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="ob-lichess">{STR.onboarding.lichessNickLabel}</Label>
            <Input
              id="ob-lichess"
              type="text"
              autoComplete="off"
              placeholder={STR.onboarding.lichessNickPlaceholder}
              {...register('lichessNick')}
            />
          </div>
        </div>
      </section>

      {serverError && <FieldError id="ob-server-error">{serverError}</FieldError>}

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
          <h1 className="text-[26px] leading-tight font-semibold tracking-[-0.02em] text-ink">
            {STR.onboarding.title}
          </h1>
          <p className="mt-2 text-sm text-ink-2">{STR.onboarding.lead}</p>
        </section>
        <Link
          href={ROUTES.home}
          className={cn(buttonVariants({ variant: 'ghost', size: 'sm' }), 'shrink-0')}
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
