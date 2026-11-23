import type { ReactNode } from 'react';
import { Link } from 'wouter';
import { Button, buttonVariants } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useOnboardingForm } from '@/features/onboarding/hooks/use-onboarding-form';
import {
  RATING_MAX,
  RATING_MIN,
  TIME_BUDGETS,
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
    selectedBudget,
  } = useOnboardingForm();

  const ratingError = errors.reportedRating?.message;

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
          <h1 className="text-[28px] leading-tight font-semibold tracking-[-0.02em] text-ink">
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
