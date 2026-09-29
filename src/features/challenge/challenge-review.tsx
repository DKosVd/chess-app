import { AnalyzeButton } from '@/features/analysis/open-in-analysis';
import { cn } from '@/lib/cn';
import { NEUTRAL_TONE_CLASS, VERDICT_TONE_CLASS } from '@/ui/tone';
import { STR } from '@/ui/strings';
import type { ChallengePuzzleResult } from './constants';
import { useChallengeReview, type ChallengeVerdict } from './use-challenge-review';




export function ChallengeReviewHeader() {
  return (
    <div className="flex flex-col gap-1">
      
      <h2 className="text-[15px] font-semibold tracking-[-0.01em] text-ink">
        {STR.challenge.reviewTitle}
      </h2>
      <p className="text-sm text-ink-2">{STR.challenge.reviewHint}</p>
    </div>
  );
}


const VERDICT_CLASS: Record<ChallengeVerdict, string> = {
  correct: VERDICT_TONE_CLASS.success,
  wrong: VERDICT_TONE_CLASS.danger,
  skipped: NEUTRAL_TONE_CLASS,
};

const VERDICT_LABEL: Record<ChallengeVerdict, string> = {
  correct: STR.challenge.solvedLabel,
  wrong: STR.challenge.wrongLabel,
  skipped: STR.challenge.skippedLabel,
};


function ChallengeReviewBody({ results }: { results: ChallengePuzzleResult[] }) {
  const rows = useChallengeReview(results);

  return (
    <ul className="flex max-h-96 flex-col gap-2 overflow-y-auto overscroll-contain pr-1">
      {rows.map((row) => (
        <li
          key={row.key}
          className="flex flex-wrap items-center gap-2 rounded-md border border-border bg-surface px-3 py-2 text-sm"
        >
          
          <span className="flex flex-wrap items-center gap-1 text-xs text-ink-2">
            <span className="figure">
              {STR.challenge.puzzle} {row.number}
            </span>
            <span aria-hidden="true">·</span>
            <span>{STR.challenge.puzzleIdLabel}</span>
            <span className="font-mono text-ink">{row.puzzleId}</span>
          </span>
          <span
            className={cn(
              'rounded-md border px-2 py-0.5 text-xs font-medium',
              VERDICT_CLASS[row.verdict],
            )}
          >
            {VERDICT_LABEL[row.verdict]}
          </span>
          {row.verdict !== 'correct' && (
            <span className="flex flex-wrap items-center gap-2 text-xs text-ink-2">
              {row.playedSan && (
                <span>
                  {STR.challenge.reviewYourMove}:{' '}
                  <span className="font-mono text-ink">{row.playedSan}</span>
                </span>
              )}
              {row.expectedSan && (
                <span>
                  {STR.challenge.reviewCorrect}:{' '}
                  <span className="font-mono text-good-text">{row.expectedSan}</span>
                </span>
              )}
            </span>
          )}
          
          <AnalyzeButton
            fen={row.target.fen}
            pgn={row.target.pgn}
            label={`${STR.analysisBoard.openInAnalysis} · ${STR.challenge.puzzle} ${row.number}`}
            className="ml-auto"
          />
        </li>
      ))}
    </ul>
  );
}


export function ChallengeReview({ results }: { results: ChallengePuzzleResult[] }) {
  return (
    <section className="flex flex-col gap-3">
      <ChallengeReviewHeader />
      <ChallengeReviewBody results={results} />
    </section>
  );
}
