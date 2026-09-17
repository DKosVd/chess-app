import { cleanup, fireEvent, screen, waitFor } from '@testing-library/react';
import { HttpResponse, http } from 'msw';
import { describe, expect, it } from 'vitest';
import { BOARD_THEME_NUMBER, boardSettingsToPrefs, type BoardThemeId } from '@/api/profile';
import { boardSettingsOf, setBoardSettings } from '@/mocks/handlers/auth';
import { ROUTES } from '@/routes';
import { PERSONAS } from '@/test/personas';
import { renderApp } from '@/test/render-app';
import { server } from '@/test/setup-tests';
import { STR } from '@/ui/strings';
import { useProfileStore } from '@/features/profile/profile-store';
import { BOARD_THEMES } from './constants';




const seeded = boardSettingsToPrefs(boardSettingsOf(PERSONAS.lite.userId));

const rgbOf = (hex: string): string => {
  const value = hex.replace('#', '');
  const [r, g, b] = [0, 2, 4].map((offset) => Number.parseInt(value.slice(offset, offset + 2), 16));
  return `rgb(${r}, ${g}, ${b})`;
};


function squareColor(square: string): string {
  const cell = document.querySelector<HTMLElement>(`[data-square="${square}"]`);
  if (!cell) throw new Error(`Клетка ${square} не найдена на доске`);
  return cell.style.backgroundColor;
}


function firstSquare(): string | null {
  return document.querySelector('[data-square]')?.getAttribute('data-square') ?? null;
}


function notationLabels(): string[] {
  return Array.from(document.querySelectorAll('[data-square] span'))
    .map((element) => element.textContent?.trim() ?? '')
    .filter((text) => /^[a-h1-8]$/.test(text));
}

function themeButton(themeId: BoardThemeId) {
  return screen.getByRole('button', { name: STR.settings.themes[themeId] });
}


const otherTheme: BoardThemeId = seeded.themeId === 'amber' ? 'emerald' : 'amber';

async function openSettings() {
  await renderApp(ROUTES.settings);
  await screen.findByText(STR.settings.previewTitle);
}

describe('Настройки доски: применение', () => {
  it('смена темы сразу перекрашивает доску', async () => {
    
    await openSettings();
    expect(themeButton(seeded.themeId)).toHaveAttribute('aria-pressed', 'true');
    
    
    await waitFor(() => expect(squareColor('a1')).toBe(rgbOf(BOARD_THEMES[seeded.themeId].dark)));

    
    fireEvent.click(themeButton(otherTheme));

    
    expect(themeButton(otherTheme)).toHaveAttribute('aria-pressed', 'true');
    expect(themeButton(seeded.themeId)).toHaveAttribute('aria-pressed', 'false');
    await waitFor(() => expect(squareColor('a1')).toBe(rgbOf(BOARD_THEMES[otherTheme].dark)));
  });

  it('настройка с сервера действует на доске другой фичи', async () => {
    
    setBoardSettings(PERSONAS.lite.userId, {
      boardTheme: BOARD_THEME_NUMBER[otherTheme],
      pieceSet: 1,
      flipBoard: true,
      showCoordinates: false,
    });

    
    await renderApp(ROUTES.challenge);
    fireEvent.click(await screen.findByRole('button', { name: STR.challenge.start }));

    
    await waitFor(() => expect(squareColor('a1')).toBe(rgbOf(BOARD_THEMES[otherTheme].dark)));
    expect(firstSquare()).toBe('h1');
    expect(notationLabels()).toHaveLength(0);
  });
});

describe('Настройки доски: сохранение', () => {
  it('сохраняет выбор в профиль: после перезагрузки он приходит с сервера', async () => {
    
    await openSettings();

    
    fireEvent.click(themeButton(otherTheme));
    fireEvent.click(screen.getByRole('button', { name: STR.settings.flipBlack }));
    
    fireEvent.click(screen.getByRole('checkbox', { name: new RegExp(STR.settings.notationTitle) }));

    
    await waitFor(() =>
      expect(boardSettingsToPrefs(boardSettingsOf(PERSONAS.lite.userId))).toEqual({
        themeId: otherTheme,
        showNotation: false,
        boardOrientation: 'black',
      }),
    );

    
    cleanup();
    useProfileStore.setState({ profile: null });
    await openSettings();

    
    expect(themeButton(otherTheme)).toHaveAttribute('aria-pressed', 'true');
    expect(firstSquare()).toBe('h1');
    expect(notationLabels()).toHaveLength(0);
    expect(localStorage.length).toBe(0);

    
    fireEvent.click(screen.getByRole('button', { name: STR.settings.flipWhite }));

    
    await waitFor(() => expect(boardSettingsOf(PERSONAS.lite.userId).flipBoard).toBe(false));
    expect(firstSquare()).toBe('a8');
  });

  it('неудачное сохранение возвращает серверное значение', async () => {
    
    server.use(
      http.put('/api/v1/profile/board-settings', () => new HttpResponse(null, { status: 500 })),
    );
    await openSettings();

    
    fireEvent.click(themeButton(otherTheme));

    
    expect(themeButton(otherTheme)).toHaveAttribute('aria-pressed', 'true');

    
    await waitFor(() =>
      expect(themeButton(seeded.themeId)).toHaveAttribute('aria-pressed', 'true'),
    );
    expect(themeButton(otherTheme)).toHaveAttribute('aria-pressed', 'false');
    expect(squareColor('a1')).toBe(rgbOf(BOARD_THEMES[seeded.themeId].dark));
  });
});
