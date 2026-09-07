import { Link } from 'wouter';
import { Button, buttonVariants } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { RouteLoading } from '@/components/route-loading';
import { PositionPlayer } from '@/features/session/position-player';
import {
  useDiagnosticPage,
  useDiagnosticResult,
} from '@/features/diagnostic/use-diagnostic';
import { cn } from '@/lib/cn';
import { ROUTES } from '@/routes';
import { STR } from '@/ui/strings';


function DiagnosticHeader() {
  return (
    <div className="max-w-2xl">
      <p className="font-mono text-xs tracking-[0.22em] text-ink-faint uppercase">
        {STR.diagnostic.kicker}
      </p>
      <h1 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">
        {STR.diagnostic.title}
      </h1>
      <p className="mt-2 text-sm text-ink-muted">{STR.diagnostic.lead}</p>
    </div>
  );
}


function DiagnosticIntro({
  skipConfirm,
  skipBusy,
  onStart,
  onAskSkip,
  onCancelSkip,
  onSkip,
}: {
  skipConfirm: boolean;
  skipBusy: boolean;
  onStart: () => void;
  onAskSkip: () => void;
  onCancelSkip: () => void;
  onSkip: () => void;
}) {
  return (
    <Card className="max-w-2xl">
      <CardHeader>
        <CardTitle>{STR.diagnostic.introTitle}</CardTitle>
        <CardDescription>{STR.diagnostic.introLead}</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <ul className="flex flex-col gap-2">
          {STR.diagnostic.features.map((feature) => (
            <li key={feature} className="flex items-start gap-2 text-sm text-ink-muted">
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
              {feature}
            </li>
          ))}
        </ul>

        <div className="flex flex-wrap items-center gap-3 border-t border-border pt-4">
          <Button size="sm" type="button" onClick={onStart}>
            {STR.diagnostic.start}
          </Button>

          {skipConfirm ? (
            <span className="flex flex-wrap items-center gap-2 rounded-md border border-border bg-surface-2/60 px-3 py-2">
              <span className="text-xs text-ink-muted">
                {STR.diagnostic.skipConfirmText}
              </span>
              <Button size="sm" type="button" disabled={skipBusy} onClick={onSkip}>
                {STR.diagnostic.skipConfirmYes}
              </Button>
              <Button
                variant="ghost"
                size="sm"
                type="button"
                disabled={skipBusy}
                onClick={onCancelSkip}
              >
                {STR.diagnostic.skipCancel}
              </Button>
            </span>
          ) : (
            <Button variant="ghost" size="sm" type="button" onClick={onAskSkip}>
              {STR.diagnostic.skip}
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}


function ResultChip({ children }: { children: string }) {
  return (
    <span className="rounded-md border border-primary/30 bg-primary/10 px-2.5 py-1 text-sm font-medium text-ink">
      {children}
    </span>
  );
}


function DiagnosticResultPanel({
  userId,
  onBack,
}: {
  userId: string | undefined;
  onBack: () => void;
}) {
  const { result, isLoading, isError } = useDiagnosticResult(true, userId);

  if (isLoading) return <RouteLoading />;

  if (isError || !result) {
    return (
      <p role="alert" className="text-sm text-danger">
        {STR.diagnostic.errorLoad}
      </p>
    );
  }

  const hasAreas = result.strengths.length > 0 || result.growthAreas.length > 0;

  return (
    <Card className="max-w-2xl">
      <CardHeader>
        <p className="font-mono text-xs tracking-[0.18em] text-ink-faint uppercase">
          {STR.diagnostic.resultKicker}
        </p>
        <CardTitle className="mt-1">{STR.diagnostic.resultTitle}</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-5">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex flex-col gap-1 rounded-md border border-border bg-surface-2/60 px-4 py-3">
            <span className="text-xs text-ink-faint">{STR.diagnostic.resultGroup}</span>
            <span className="tabular text-2xl font-semibold text-ink">
              {result.groupCode}
            </span>
          </div>
          <div className="flex flex-col gap-1 rounded-md border border-border bg-surface-2/60 px-4 py-3">
            <span className="text-xs text-ink-faint">{STR.diagnostic.resultRating}</span>
            <span className="tabular text-2xl font-semibold text-ink">
              {result.trainingRating}
            </span>
          </div>
        </div>

        {hasAreas ? (
          <div className="flex flex-col gap-3">
            {result.strengths.length > 0 ? (
              <div className="flex flex-col gap-1.5">
                <p className="text-xs font-semibold tracking-wide text-ink-faint uppercase">
                  {STR.diagnostic.resultStrengths}
                </p>
                <div className="flex flex-wrap gap-2">
                  {result.strengths.map((category) => (
                    <ResultChip key={category}>
                      {STR.session.categoryLabels[category as keyof typeof STR.session.categoryLabels] ??
                        category}
                    </ResultChip>
                  ))}
                </div>
              </div>
            ) : null}
            {result.growthAreas.length > 0 ? (
              <div className="flex flex-col gap-1.5">
                <p className="text-xs font-semibold tracking-wide text-ink-faint uppercase">
                  {STR.diagnostic.resultGrowth}
                </p>
                <div className="flex flex-wrap gap-2">
                  {result.growthAreas.map((category) => (
                    <ResultChip key={category}>
                      {STR.session.categoryLabels[category as keyof typeof STR.session.categoryLabels] ??
                        category}
                    </ResultChip>
                  ))}
                </div>
              </div>
            ) : null}
          </div>
        ) : (
          <p className="text-sm text-ink-muted">{STR.diagnostic.noAreas}</p>
        )}

        <div className="flex items-center gap-3 border-t border-border pt-4">
          <Button variant="outline" size="sm" type="button" onClick={onBack}>
            {STR.diagnostic.retry}
          </Button>
          <Link
            href={ROUTES.home}
            className={cn(buttonVariants({ variant: 'default', size: 'sm' }))}
          >
            {STR.diagnostic.backHome}
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}


function DiagnosticBody() {
  const page = useDiagnosticPage();

  if (page.phase === 'picking') {
    return (
      <DiagnosticIntro
        skipConfirm={page.skipConfirm}
        skipBusy={page.skipBusy}
        onStart={() => void page.startDiagnostic()}
        onAskSkip={page.confirmSkip}
        onCancelSkip={page.cancelSkip}
        onSkip={() => void page.doSkip()}
      />
    );
  }

  if (page.phase === 'starting') return <RouteLoading />;

  if (page.phase === 'running' && page.session) {
    return (
      <PositionPlayer
        key={`${page.session.id}-${page.index}`}
        positionId={page.session.positionIds[page.index]}
        index={page.index}
        total={page.total}
        onAttempt={(attempt) => page.onAttempt(attempt)}
        allowEngine={false}
      />
    );
  }

  if (page.phase === 'summary') {
    return <DiagnosticResultPanel userId={page.userId} onBack={page.backHome} />;
  }

  return null;
}


export function DiagnosticPage() {
  return (
    <div className="flex flex-col gap-6 py-4 sm:py-6">
      <DiagnosticHeader />
      <DiagnosticBody />
    </div>
  );
}
