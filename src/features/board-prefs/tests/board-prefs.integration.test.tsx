import { cleanup, fireEvent, screen, waitFor, within } from '@testing-library/react';
import { HttpResponse, http } from 'msw';
import { describe, expect, it } from 'vitest';
import {
  BOARD_PRESETS,
  BOARD_THEME_NUMBER,
  boardSettingsToPrefs,
  type CellPaletteId,
} from '@/api/profile';
import { boardSettingsOf, setBoardSettings } from '@/mocks/handlers/auth';
import { ROUTES } from '@/routes';
import { PERSONAS } from '@/test/personas';
import { renderApp } from '@/test/render-app';
import { server } from '@/test/setup-tests';
import { STR } from '@/ui/strings';
import { useProfileStore } from '@/features/profile/hooks/profile-store';
import { ACCENTS, CELL_PALETTES } from '@/features/board-prefs/utils/appearance';
import {
  BOARD_APPEARANCE_KEY,
  useBoardAppearanceStore,
} from '@/features/board-prefs/hooks/appearance-store';
import { PIECE_SET_ORDER } from '@/features/board-prefs/utils/piece-sets';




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


function boardVars(): CSSStyleDeclaration {
  const board = document.querySelector<HTMLElement>('[data-board]');
  if (!board) throw new Error('Доска не найдена');
  return board.style;
}


function firstSquare(): string | null {
  return document.querySelector('[data-square]')?.getAttribute('data-square') ?? null;
}


function boardPieceSets(setId: string): NodeListOf<Element> {
  return document.querySelectorAll(`[data-board] svg[data-piece-set="${setId}"]`);
}


function pressSizeKey(key: 'Home' | 'End' | 'ArrowRight' | 'ArrowLeft') {
  fireEvent.keyDown(screen.getByRole('slider', { name: STR.settings.sizeTitle }), { key });
}


function notationLabels(): string[] {
  return Array.from(document.querySelectorAll('[data-square] span'))
    .map((element) => element.textContent?.trim() ?? '')
    .filter((text) => /^[a-h1-8]$/.test(text));
}


function option(group: string, title: string) {
  return screen.getByRole('button', { name: `${group}: ${title}` });
}


const otherPreset = BOARD_PRESETS.find((preset) => preset.themeId !== seeded.themeId)!;
const otherCells: CellPaletteId = otherPreset.themeId;

async function openSettings() {
  await renderApp(ROUTES.settings);
  
  await screen.findByText(STR.settings.themeTitle);
}


async function reloadTab() {
  cleanup();
  useProfileStore.setState({ profile: null });
  const saved = localStorage.getItem(BOARD_APPEARANCE_KEY);
  useBoardAppearanceStore.setState({ appearance: {} });
  if (saved) localStorage.setItem(BOARD_APPEARANCE_KEY, saved);
  await useBoardAppearanceStore.persist.rehydrate();
  await openSettings();
}


function savedAppearance(): unknown {
  const raw = localStorage.getItem(BOARD_APPEARANCE_KEY);
  if (!raw) throw new Error('Тонкая настройка вида не сохранена локально');
  return (JSON.parse(raw) as { state?: { appearance?: unknown } }).state?.appearance;
}

describe('Настройки доски: применение', () => {
  it('пресет сразу перекрашивает доску и ставит акценты', async () => {
    
    await openSettings();
    await waitFor(() => expect(squareColor('a1')).toBe(rgbOf(CELL_PALETTES[seeded.themeId].dark)));

    
    fireEvent.click(
      screen.getByRole('button', { name: STR.settings.presets[otherPreset.themeId] }),
    );

    
    await waitFor(() => expect(squareColor('a1')).toBe(rgbOf(CELL_PALETTES[otherCells].dark)));
    expect(boardVars().getPropertyValue('--board-active')).toBe(
      `rgba(${ACCENTS[otherPreset.active]}, 0.45)`,
    );
  });

  it('тонкая настройка меняет только своё: акценты, тени, размер', async () => {
    
    await openSettings();

    
    fireEvent.click(option(STR.settings.activeTitle, STR.settings.accents.violet));
    fireEvent.click(option(STR.settings.dotsTitle, STR.settings.accents.rose));
    
    expect(
      option(STR.settings.shadowTitle, STR.settings.shadows.strong).querySelector('svg'),
    ).not.toBeNull();
    fireEvent.click(option(STR.settings.shadowTitle, STR.settings.shadows.strong));

    
    expect(boardVars().getPropertyValue('--board-active')).toBe(`rgba(${ACCENTS.violet}, 0.45)`);
    expect(boardVars().getPropertyValue('--board-dot')).toBe(`rgba(${ACCENTS.rose}, 0.7)`);
    expect(boardVars().getPropertyValue('--board-piece-shadow')).toContain('drop-shadow');
    
    expect(squareColor('a1')).toBe(rgbOf(CELL_PALETTES[seeded.themeId].dark));

    
    pressSizeKey('End');

    
    expect(boardVars().getPropertyValue('--board-piece-scale')).toBe('1.3');
    expect(screen.getByText('130%')).toBeInTheDocument();
  });

  it('свотчи акцентов показывают цвет, а выбранный обведён', async () => {
    
    await openSettings();

    
    expect(screen.getByRole('group', { name: STR.settings.activeTitle })).toBeInTheDocument();
    const violet = option(STR.settings.activeTitle, STR.settings.accents.violet);
    
    const seededActive = option(
      STR.settings.activeTitle,
      STR.settings.accents[seeded.appearance.active],
    );
    expect(seededActive).toHaveAttribute('aria-pressed', 'true');
    expect(violet).toHaveAttribute('aria-pressed', 'false');

    
    fireEvent.click(violet);

    
    expect(violet).toHaveAttribute('aria-pressed', 'true');
    expect(boardVars().getPropertyValue('--board-active')).toBe(`rgba(${ACCENTS.violet}, 0.45)`);
  });

  it('выбранный пресет отмечен галочкой, и она переезжает на новый выбор', async () => {
    
    await openSettings();
    const presetButton = (themeId: CellPaletteId) =>
      screen.getByRole('button', { name: STR.settings.presets[themeId] });

    
    const seededButton = presetButton(seeded.themeId);
    expect(seededButton).toHaveAttribute('aria-pressed', 'true');
    expect(seededButton.querySelector('svg')).not.toBeNull();
    const otherButton = presetButton(otherCells);
    expect(otherButton).toHaveAttribute('aria-pressed', 'false');
    expect(otherButton.querySelector('svg')).toBeNull();

    
    fireEvent.click(otherButton);

    
    await waitFor(() => expect(otherButton.querySelector('svg')).not.toBeNull());
    expect(seededButton.querySelector('svg')).toBeNull();
  });

  it('тема оформления переключается прямо из настроек', async () => {
    
    
    await openSettings();
    const card = document.querySelector<HTMLElement>('[data-setting="app-theme"]');
    if (!card) throw new Error('Карточка темы не найдена');

    
    
    const dark = within(card).getByRole('button', { name: STR.theme.short.dark });
    fireEvent.click(dark);

    
    await waitFor(() => expect(document.documentElement.getAttribute('data-theme')).toBe('dark'));
    expect(dark).toHaveAttribute('aria-pressed', 'true');
    expect(dark).not.toHaveAttribute('title');
    fireEvent.focus(dark);
    expect(await screen.findByRole('tooltip')).toHaveTextContent(STR.theme.dark);
  });

  it('настройка с сервера действует на доске другой фичи', async () => {
    
    setBoardSettings(PERSONAS.lite.userId, {
      boardTheme: BOARD_THEME_NUMBER[otherCells],
      pieceSet: 1,
      flipBoard: false,
      showCoordinates: false,
    });

    
    await renderApp(ROUTES.challenge);
    fireEvent.click(await screen.findByRole('button', { name: STR.challenge.start }));

    
    await waitFor(() => expect(squareColor('a1')).toBe(rgbOf(CELL_PALETTES[otherCells].dark)));
    expect(notationLabels()).toHaveLength(0);
  });
});

describe('Настройки доски: сохранение', () => {
  it('сохраняет выбор в профиль: после перезагрузки он приходит с сервера', async () => {
    
    await openSettings();

    
    fireEvent.click(
      screen.getByRole('button', { name: STR.settings.presets[otherPreset.themeId] }),
    );
    
    fireEvent.click(screen.getByRole('checkbox', { name: new RegExp(STR.settings.notationTitle) }));

    
    await waitFor(() =>
      expect(boardSettingsToPrefs(boardSettingsOf(PERSONAS.lite.userId))).toEqual({
        ...seeded,
        themeId: otherCells,
        appearance: otherPreset,
        showNotation: false,
      }),
    );

    
    expect(await screen.findByText(STR.settings.saved)).toHaveAttribute('role', 'status');

    
    await reloadTab();

    
    expect(squareColor('a1')).toBe(rgbOf(CELL_PALETTES[otherCells].dark));
    expect(notationLabels()).toHaveLength(0);
    expect(savedAppearance()).toEqual({
      active: otherPreset.active,
      dots: otherPreset.dots,
      shadow: otherPreset.shadow,
      size: otherPreset.size,
    });
    
    
    
    expect(Object.keys(boardSettingsOf(PERSONAS.lite.userId)).sort()).toEqual([
      'boardTheme',
      'flipBoard',
      'pieceSet',
      'showCoordinates',
    ]);
  });

  it('набор фигур сохраняется в профиль, применяется на доске и не зависит от пресета', async () => {
    
    await openSettings();
    expect(boardPieceSets('minimal')).toHaveLength(0);
    
    expect(document.querySelectorAll('svg[data-piece-set="minimal"]').length).toBeGreaterThan(0);

    
    fireEvent.click(option(STR.settings.piecesTitle, STR.settings.pieces.minimal));

    
    await waitFor(() => expect(boardPieceSets('minimal').length).toBeGreaterThan(0));
    await waitFor(() => expect(boardSettingsOf(PERSONAS.lite.userId).pieceSet).toBe(2));

    
    fireEvent.click(
      screen.getByRole('button', { name: STR.settings.presets[otherPreset.themeId] }),
    );

    
    expect(boardSettingsOf(PERSONAS.lite.userId).pieceSet).toBe(2);
    expect(boardPieceSets('minimal').length).toBeGreaterThan(0);
  });

  it('смена набора заменяет фигуры доски, а не рисует два набора сразу', async () => {
    
    await openSettings();
    fireEvent.click(option(STR.settings.piecesTitle, STR.settings.pieces.minimal));
    await waitFor(() => expect(boardPieceSets('minimal').length).toBeGreaterThan(0));

    
    fireEvent.click(option(STR.settings.piecesTitle, STR.settings.pieces.funny));

    
    await waitFor(() => expect(boardPieceSets('funny').length).toBeGreaterThan(0));
    expect(boardPieceSets('minimal')).toHaveLength(0);
    await waitFor(() => expect(boardSettingsOf(PERSONAS.lite.userId).pieceSet).toBe(3));

    
    fireEvent.click(option(STR.settings.piecesTitle, STR.settings.pieces.classic));

    
    await waitFor(() =>
      expect(document.querySelectorAll('[data-board] svg[data-piece-set]')).toHaveLength(0),
    );
    await waitFor(() => expect(boardSettingsOf(PERSONAS.lite.userId).pieceSet).toBe(1));
  });

  it('варианты «Объёмных» — отдельные наборы: видны все, и выбранный ставит свой номер', async () => {
    
    await openSettings();

    
    
    for (const setId of PIECE_SET_ORDER) {
      expect(
        screen.getByRole('button', {
          name: `${STR.settings.piecesTitle}: ${STR.settings.pieces[setId]}`,
        }),
        setId,
      ).toBeInTheDocument();
    }

    
    fireEvent.click(option(STR.settings.piecesTitle, STR.settings.pieces['volume-marble']));

    
    await waitFor(() => expect(boardPieceSets('volume-marble').length).toBeGreaterThan(0));
    expect(boardPieceSets('volume-classic')).toHaveLength(0);
    await waitFor(() => expect(boardSettingsOf(PERSONAS.lite.userId).pieceSet).toBe(5));
  });

  it('тонкая настройка переживает перезагрузку и не трогает профиль', async () => {
    
    await openSettings();

    
    fireEvent.click(option(STR.settings.activeTitle, STR.settings.accents.violet));
    fireEvent.click(option(STR.settings.dotsTitle, STR.settings.accents.rose));
    fireEvent.click(option(STR.settings.shadowTitle, STR.settings.shadows.strong));
    pressSizeKey('End');

    
    expect(boardVars().getPropertyValue('--board-active')).toBe(`rgba(${ACCENTS.violet}, 0.45)`);
    
    await waitFor(() =>
      expect(Object.keys(boardSettingsOf(PERSONAS.lite.userId)).sort()).toEqual([
        'boardTheme',
        'flipBoard',
        'pieceSet',
        'showCoordinates',
      ]),
    );

    
    await reloadTab();

    
    await waitFor(() => expect(squareColor('a1')).toBe(rgbOf(CELL_PALETTES[seeded.themeId].dark)));
    expect(boardVars().getPropertyValue('--board-active')).toBe(`rgba(${ACCENTS.violet}, 0.45)`);
    expect(boardVars().getPropertyValue('--board-dot')).toBe(`rgba(${ACCENTS.rose}, 0.7)`);
    expect(boardVars().getPropertyValue('--board-piece-scale')).toBe('1.3');
  });

  it('переворот доски из ряда действий — только эта доска и не трогает профиль', async () => {
    
    await openSettings();
    expect(firstSquare()).toBe('a8');

    
    fireEvent.click(screen.getByRole('button', { name: STR.board.flipAction }));

    
    await waitFor(() => expect(firstSquare()).toBe('h1'));
    
    await waitFor(() =>
      expect(boardSettingsOf(PERSONAS.lite.userId).flipBoard).toBe(
        seeded.boardOrientation === 'black',
      ),
    );
  });

  it('неудачное сохранение возвращает серверное значение', async () => {
    
    server.use(http.put('/api/v1/profile', () => new HttpResponse(null, { status: 500 })));
    await openSettings();

    
    fireEvent.click(
      screen.getByRole('button', { name: STR.settings.presets[otherPreset.themeId] }),
    );

    
    await waitFor(() => expect(squareColor('a1')).toBe(rgbOf(CELL_PALETTES[otherCells].dark)));

    
    await waitFor(() => expect(squareColor('a1')).toBe(rgbOf(CELL_PALETTES[seeded.themeId].dark)));

    
    expect(await screen.findByText(STR.settings.saveError)).toHaveAttribute('role', 'alert');
  });

  it('ответ PUT /profile — источник правды, а не наша оптимистичная запись', async () => {
    
    
    
    await openSettings();
    const truth = useProfileStore.getState().profile;
    if (!truth) throw new Error('Профиль не поднят: снимок нужен для заглушки');
    server.use(
      http.put('/api/v1/profile', () =>
        HttpResponse.json({
          ...truth,
          boardSettings: { ...truth.boardSettings, boardTheme: BOARD_THEME_NUMBER[seeded.themeId] },
        }),
      ),
    );

    
    fireEvent.click(
      screen.getByRole('button', { name: STR.settings.presets[otherPreset.themeId] }),
    );

    
    await waitFor(() => expect(squareColor('a1')).toBe(rgbOf(CELL_PALETTES[otherCells].dark)));
    
    await waitFor(() => expect(squareColor('a1')).toBe(rgbOf(CELL_PALETTES[seeded.themeId].dark)));
    expect(useProfileStore.getState().profile?.boardSettings.boardTheme).toBe(
      BOARD_THEME_NUMBER[seeded.themeId],
    );
    
    expect(await screen.findByText(STR.settings.saved)).toHaveAttribute('role', 'status');
    expect(screen.queryByText(STR.settings.saveError)).toBeNull();
  });
});
