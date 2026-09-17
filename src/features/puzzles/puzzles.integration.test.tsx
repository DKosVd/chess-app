import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { HttpResponse, http } from 'msw';
import { describe, expect, it } from 'vitest';
import { ROUTES } from '@/routes';
import { playMoveAndWait } from '@/test/board';
import { PERSONAS } from '@/test/personas';
import { renderApp } from '@/test/render-app';
import { server } from '@/test/setup-tests';
import { STR } from '@/ui/strings';
import { completePuzzle } from '@/mocks/state/puzzles';



const START_RATING = 1500;
const MIX = STR.puzzles.angleLabels.mix;
const ENDGAME = STR.puzzles.angleLabels.endgame;
const NEXT = STR.puzzles.next;
const PICK = STR.puzzles.toPick;
const SKIP = STR.session.skip;
const ADVANCE = STR.session.next;
const SOLVED = STR.session.solvedText;
const SKIPPED = STR.session.skippedText;


function captureCompletes() {
  const captured = { current: [] as { puzzleId: string; win: boolean }[] };
  server.use(
    http.post('/api/v1/puzzles/:puzzleId/complete', async ({ request, params }) => {
      const body = (await request.json()) as { win: boolean };
      const puzzleId = String(params.puzzleId);
      captured.current.push({ puzzleId, win: body.win });
      return HttpResponse.json(completePuzzle(PERSONAS.lite.userId, puzzleId, body.win));
    }),
  );
  return captured;
}


async function pickRating(expected: number) {
  await waitFor(() => {
    const figure = screen.getByText(STR.puzzles.ratingLabel).closest('div');
    expect(within(figure as HTMLElement).getByText(String(expected))).toBeInTheDocument();
  });
}


function angleButton(name: string): HTMLElement {
  const group = screen.getByRole('group', { name: STR.puzzles.angleLabel });
  return within(group).getByRole('button', { name });
}


function runHeaderRating(expected: number): void {
  
  const line = screen.getByText(STR.puzzles.puzzleRatingLabel, { exact: false });
  expect(within(line.closest('p') as HTMLElement).getByText(String(expected))).toBeInTheDocument();
}

describe('Пазлы в тренинг-руме', () => {
  it('в выборе показывает рейтинг пазлов из профиля и два угла', async () => {
    
    await renderApp(ROUTES.trainingRoom);

    
    expect(await screen.findByText(STR.puzzles.title)).toBeInTheDocument();
    await pickRating(START_RATING);
    expect(angleButton(MIX)).toBeInTheDocument();
    expect(angleButton(ENDGAME)).toBeInTheDocument();
  });

  it('решённый пазл уходит как win, рейтинг растёт, «Следующий» берёт другой пазл', async () => {
    
    const completes = captureCompletes();
    const user = userEvent.setup();
    await renderApp(ROUTES.trainingRoom);

    
    await user.click(angleButton(MIX));

    
    expect(await screen.findByText('Ферзевый мат')).toBeInTheDocument();
    runHeaderRating(1520);

    
    await playMoveAndWait('f7', 'g7');
    await screen.findByText(SOLVED);
    await user.click(screen.getByRole('button', { name: ADVANCE }));

    
    await waitFor(() => expect(completes.current).toEqual([{ puzzleId: 'ciPYw', win: true }]));
    expect(await screen.findByText(STR.puzzles.winText)).toBeInTheDocument();
    expect(screen.getByText('1512')).toBeInTheDocument();
    expect(screen.getByText('+12')).toBeInTheDocument();

    
    await user.click(screen.getByRole('button', { name: NEXT }));

    
    expect(await screen.findByText('Ладейный мат')).toBeInTheDocument();
    expect(screen.queryByText(STR.puzzles.winText)).not.toBeInTheDocument();

    
    await user.click(screen.getByRole('button', { name: PICK }));
    await pickRating(1512);
  });

  it('сдача (пропуск) уходит как win: false, рейтинг пазлов падает', async () => {
    
    const completes = captureCompletes();
    const user = userEvent.setup();
    await renderApp(ROUTES.trainingRoom);

    
    await user.click(angleButton(ENDGAME));
    expect(await screen.findByText('Превращение')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: SKIP }));
    expect(await screen.findByText(SKIPPED)).toBeInTheDocument();

    
    await waitFor(() => expect(completes.current).toEqual([{ puzzleId: 'Zx9Kp', win: false }]));
    expect(await screen.findByText(STR.puzzles.lossText)).toBeInTheDocument();
    expect(screen.getByText('1488')).toBeInTheDocument();
  });

  it('когда пул угла исчерпан, показывает путь назад, а не пустую доску', async () => {
    
    captureCompletes();
    const user = userEvent.setup();
    await renderApp(ROUTES.trainingRoom);

    
    await user.click(angleButton(ENDGAME));
    await screen.findByText('Превращение');
    await user.click(screen.getByRole('button', { name: SKIP }));
    await screen.findByText(STR.puzzles.lossText);
    await user.click(screen.getByRole('button', { name: NEXT }));

    
    expect(await screen.findByText(STR.puzzles.emptyPool)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: PICK }));
    await pickRating(1488);
  });
});
