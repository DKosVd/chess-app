import { fill } from '@/lib/fill';
import { STR } from '@/ui/strings';
import type { ReviewAnalysis } from './classify-game';
import { MOVE_LABEL_ORDER, type MoveLabel } from './classification';
import { classificationLabel } from './classification-label';
import type { ReviewGame } from './review-game';




const MISTAKE_LABELS: ReadonlySet<MoveLabel> = new Set<MoveLabel>(['blunder', 'mistake', 'miss']);


const MISTAKE_LIMIT = 5;


function moveName(game: ReviewGame, index: number): string {
  const fen = game.plies[index]?.before ?? '';
  const parts = fen.split(' ');
  const number = Number(parts[5]);
  const safeNumber = Number.isFinite(number) && number > 0 ? number : 1;
  return `${safeNumber}${parts[1] === 'b' ? '...' : '.'} ${game.plies[index]?.san ?? ''}`;
}


function accuracyText(value: number | null): string {
  return value === null ? STR.gameReview.report.accuracyNone : value.toFixed(1);
}


function lossText(lossCp: number): string {
  return (lossCp / 100).toFixed(2);
}

export function analysisReport({
  game,
  analysis,
  depth,
  stopped = false,
}: {
  game: ReviewGame;
  analysis: ReviewAnalysis;
  depth: number;
  
  stopped?: boolean;
}): string {
  const lines: string[] = [];
  const white = game.headers.White?.trim() || STR.gameReview.report.unknownPlayer;
  const black = game.headers.Black?.trim() || STR.gameReview.report.unknownPlayer;
  const result = game.headers.Result?.trim() || '*';

  lines.push(fill(STR.gameReview.report.title, { players: `${white} — ${black} · ${result}` }));
  lines.push(fill(STR.gameReview.report.depth, { depth: String(depth) }));

  if (game.plies.length === 0) {
    lines.push('');
    lines.push(STR.gameReview.report.noMoves);
    return lines.join('\n');
  }

  const accuracy = fill(STR.gameReview.report.accuracy, {
    white: accuracyText(analysis.accuracy.white),
    black: accuracyText(analysis.accuracy.black),
  });
  lines.push(
    stopped
      ? fill(STR.gameReview.report.accuracyStopped, {
          white: accuracyText(analysis.accuracy.white),
          black: accuracyText(analysis.accuracy.black),
        })
      : accuracy,
  );

  
  
  
  const marks = MOVE_LABEL_ORDER.map((label) => ({
    label,
    count: analysis.counts[label].white + analysis.counts[label].black,
  }))
    .filter((item) => item.count > 0)
    .map((item) =>
      fill(STR.gameReview.report.mark, {
        label: classificationLabel(item.label),
        count: String(item.count),
      }),
    );
  if (marks.length > 0) lines.push(fill(STR.gameReview.report.marks, { list: marks.join(', ') }));

  const mistakes = analysis.moves
    .map((move, index) => ({ move, index }))
    .filter(({ move }) => move.label !== null && MISTAKE_LABELS.has(move.label))
    .sort((left, right) => right.move.lossCp - left.move.lossCp)
    .slice(0, MISTAKE_LIMIT);

  lines.push('');
  lines.push(STR.gameReview.report.mistakes);
  if (mistakes.length === 0) {
    lines.push(STR.gameReview.report.noMistakes);
  } else {
    for (const { move, index } of mistakes) {
      lines.push(
        fill(STR.gameReview.report.mistake, {
          move: moveName(game, index),
          label: classificationLabel(move.label as MoveLabel),
          loss: lossText(move.lossCp),
        }),
      );
    }
  }

  return lines.join('\n');
}
