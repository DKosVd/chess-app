import { act, cleanup, fireEvent, renderHook, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { SHARE_COMPRESSED_MAX_CHARS, compressLine, decompressLine } from '@/lib/share-link';
import { moveNames } from '@/test/analysis';
import { playMoveAndWait } from '@/test/board';
import { renderApp } from '@/test/render-app';
import { STR } from '@/ui/strings';
import { ANALYSIS_START_FEN, pgnHref } from './constants';
import { useAnalysisPosition } from './use-analysis-position';




function stubClipboard() {
  const writeText = vi.fn(async (_text: string) => undefined);
  Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true });
  return writeText;
}

afterEach(() => {
  Reflect.deleteProperty(navigator, 'clipboard');
  Reflect.deleteProperty(document, 'execCommand');
});


function stubExecCommand(result = true) {
  const execCommand = vi.fn(() => result);
  Object.defineProperty(document, 'execCommand', { value: execCommand, configurable: true });
  return execCommand;
}


async function openLine(line: string) {
  await renderApp(pgnHref(line));
  await screen.findByText(STR.analysisBoard.movesTitle);
}


function longLine(): string {
  const pieces = ['', 'N', 'B', 'R', 'Q', 'K'];
  const files = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
  const ranks = ['1', '2', '3', '4', '5', '6', '7', '8'];
  const suffixes = ['', '+', '#'];
  let seed = 1;
  const random = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4_294_967_296;
  };
  const pick = (list: readonly string[]): string => list[Math.floor(random() * list.length)] ?? '';
  const tokens: string[] = [];
  for (let ply = 1; ply <= 1000; ply++) {
    if (ply % 2 === 1) tokens.push(`${(ply + 1) / 2}.`);
    const capture = random() < 0.2 ? 'x' : '';
    tokens.push(`${pick(pieces)}${capture}${pick(files)}${pick(ranks)}${pick(suffixes)}`);
  }
  return tokens.join(' ');
}

describe('Анализ: ссылка на разбор', () => {
  it('скопированная ссылка снова открывает тот же разбор', async () => {
    
    const writeText = stubClipboard();
    await openLine('1. e4 e5');
    await playMoveAndWait('g1', 'f3');
    await screen.findByRole('button', { name: 'Nf3' });

    
    fireEvent.click(screen.getByRole('button', { name: STR.analysisBoard.copyLink }));

    
    
    
    expect(await screen.findByText(STR.analysisBoard.copiedLink)).toBeInTheDocument();
    await waitFor(() => expect(writeText).toHaveBeenCalledTimes(1));
    expect(screen.getByRole('button', { name: STR.analysisBoard.copyLink })).toBeInTheDocument();
    const shared = new URL(String(writeText.mock.calls[0]?.[0]));
    const encoded = shared.searchParams.get('pgn') ?? '';
    expect(shared.pathname).toBe('/analysis');
    expect(encoded).not.toBe('');
    expect(decompressLine(encoded)).toContain('Nf3');

    
    cleanup();
    await renderApp(`${shared.pathname}${shared.search}`);

    
    expect(await screen.findByText(STR.analysisBoard.movesTitle)).toBeInTheDocument();
    expect(moveNames()).toEqual(['e4', 'e5', 'Nf3']);
    expect(screen.getByRole('button', { name: 'Nf3' })).toHaveAttribute('aria-current', 'step');
  });

  it('слишком длинный разбор в ссылку не влезает — говорим об этом', () => {
    
    
    
    const writeText = stubClipboard();
    const line = longLine();
    expect(compressLine(line).length).toBeGreaterThan(SHARE_COMPRESSED_MAX_CHARS);
    const { result } = renderHook(() =>
      useAnalysisPosition({
        fen: ANALYSIS_START_FEN,
        pgn: line,
        onLoadFen: vi.fn(),
        onLoadLine: vi.fn(),
        onCopyLink: () => 'https://example.test/analysis',
      }),
    );

    
    act(() => result.current.copyLink());

    
    
    expect(result.current.error).toBe(STR.analysisBoard.linkTooLong);
    expect(writeText).not.toHaveBeenCalled();
    expect(result.current.copiedNotice).toBeNull();
  });

  it('копирование FEN подтверждается уведомлением', async () => {
    
    const writeText = stubClipboard();
    await renderApp('/analysis');
    await screen.findByText(STR.analysisBoard.movesTitle);

    
    fireEvent.click(screen.getByRole('button', { name: STR.analysisBoard.copyFen }));

    
    expect(await screen.findByText(STR.analysisBoard.copiedFen)).toBeInTheDocument();
    await waitFor(() => expect(writeText).toHaveBeenCalledTimes(1));
    expect(String(writeText.mock.calls[0]?.[0])).toContain(ANALYSIS_START_FEN);
  });

  it('недоступный буфер обмена не молчит', async () => {
    
    await renderApp('/analysis');
    await screen.findByText(STR.analysisBoard.movesTitle);

    
    fireEvent.click(screen.getByRole('button', { name: STR.analysisBoard.copyFen }));

    
    expect(await screen.findByRole('alert')).toHaveTextContent(STR.analysisBoard.copyFailed);
    expect(screen.getByRole('button', { name: STR.analysisBoard.copyFen })).toBeInTheDocument();
  });

  it('Clipboard API нет — копируем запасным путём', async () => {
    
    const execCommand = stubExecCommand();
    await renderApp('/analysis');
    await screen.findByText(STR.analysisBoard.movesTitle);

    
    fireEvent.click(screen.getByRole('button', { name: STR.analysisBoard.copyFen }));

    
    expect(await screen.findByText(STR.analysisBoard.copiedFen)).toBeInTheDocument();
    expect(execCommand).toHaveBeenCalledWith('copy');
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('Clipboard API отказал (нет разрешения) — тоже уходим на запасной путь', async () => {
    
    const writeText = vi.fn(async (_text: string) => {
      throw new Error('denied');
    });
    Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true });
    const execCommand = stubExecCommand();
    await renderApp('/analysis');
    await screen.findByText(STR.analysisBoard.movesTitle);

    
    fireEvent.click(screen.getByRole('button', { name: STR.analysisBoard.copyFen }));

    
    expect(await screen.findByText(STR.analysisBoard.copiedFen)).toBeInTheDocument();
    expect(writeText).toHaveBeenCalledTimes(1);
    expect(execCommand).toHaveBeenCalledWith('copy');
  });
});
