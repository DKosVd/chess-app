import { useEffect, type ReactElement, type ReactNode } from 'react';
import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { MoveQualityBand } from '@/lib/move-quality';
import type { MoveListToken } from '@/lib/move-tree';
import { moveQualityLabel } from '@/ui/move-quality-label';
import { STR } from '@/ui/strings';
import { useBoardExtrasStore } from '@/features/board/hooks/board-extras-store';
import {
  isSameMoveRow,
  MoveList,
  type MoveListAnnotation,
  type MoveListMenu,
} from '@/features/board/components/move-list';



const menu = vi.hoisted(() => ({
  mounts: 0,
  openers: [] as ((open: boolean) => void)[],
}));

vi.mock('@/components/ui/context-menu', () => ({
  ContextMenu: ({
    children,
    onOpenChange,
  }: {
    children: ReactNode;
    onOpenChange?: (open: boolean) => void;
  }) => {
    menu.openers.push(onOpenChange ?? (() => undefined));
    useEffect(() => {
      menu.mounts += 1;
    }, []);
    return <div>{children}</div>;
  },
  ContextMenuTrigger: ({ children }: { children: ReactElement }) => (
    
    <div onContextMenu={() => menu.openers.at(-1)?.(true)}>{children}</div>
  ),
  ContextMenuContent: ({ children, ...props }: { children: ReactNode; 'aria-label'?: string }) => (
    <div role="menu" aria-label={props['aria-label']}>
      {children}
    </div>
  ),
  ContextMenuItem: ({
    children,
    onSelect,
    variant: _variant,
    ...props
  }: {
    children: ReactNode;
    onSelect?: () => void;
    
    variant?: string;
  }) => (
    <button type="button" role="menuitem" onClick={onSelect} {...props}>
      {children}
    </button>
  ),
  ContextMenuLabel: ({ children }: { children: ReactNode }) => <div>{children}</div>,
  ContextMenuSeparator: () => <hr />,
}));

const PROMOTE = STR.gameHistory.movePromote;
const REMOVE = STR.gameHistory.moveRemove;


function lineTokens(): MoveListToken[] {
  return [
    { kind: 'number', text: '1.' },
    { kind: 'move', nodeId: 'n-e4', san: 'e4', ply: 1, depth: 0 },
    { kind: 'move', nodeId: 'n-e5', san: 'e5', ply: 2, depth: 0 },
    { kind: 'number', text: '2.' },
    { kind: 'move', nodeId: 'n-nf3', san: 'Nf3', ply: 3, depth: 0 },
  ];
}


function longTokens(moves: number): MoveListToken[] {
  const tokens: MoveListToken[] = [];
  for (let ply = 1; ply <= moves; ply += 1) {
    if (ply % 2 === 1) tokens.push({ kind: 'number', text: `${(ply + 1) / 2}.` });
    tokens.push({ kind: 'move', nodeId: `n-${ply}`, san: `Nf${ply}`, ply, depth: 0 });
  }
  return tokens;
}

function renderList(
  tokens: MoveListToken[],
  over: { menu?: Partial<MoveListMenu>; header?: ReactNode } = {},
) {
  const onJump = vi.fn();
  const onPromote = vi.fn();
  const onRemove = vi.fn();
  render(
    <MoveList
      tokens={tokens}
      qualities={new Map()}
      currentId="n-e4"
      onJump={onJump}
      focus={null}
      menu={{ canPromote: () => true, onPromote, onRemove, ...over.menu }}
      {...(over.header ? { header: over.header } : {})}
    />,
  );
  return { onJump, onPromote, onRemove };
}

const rowOf = (san: string) => screen.getByRole('button', { name: san });

describe('Список ходов: раскладка строками', () => {
  it('каждая пара — своя строка: номер, ход белых и ход чёрных вместе', () => {
    
    renderList(lineTokens());

    
    const rows = screen.getAllByRole('listitem');
    expect(rows).toHaveLength(2);
    expect(within(rows[0]).getByRole('button', { name: 'e4' })).toBeInTheDocument();
    expect(within(rows[0]).getByRole('button', { name: 'e5' })).toBeInTheDocument();
    expect(within(rows[1]).getByRole('button', { name: 'Nf3' })).toBeInTheDocument();
    expect(within(rows[1]).queryByRole('button', { name: 'e5' })).not.toBeInTheDocument();
    
    expect(rows[0].textContent).toBe('1.e4e5');
    expect(rows[1].textContent).toBe('2.Nf3');
  });

  it('комментарий PGN — отдельной строкой рядом с ходом, а не клеткой хода', () => {
    
    const tokens: MoveListToken[] = [
      { kind: 'number', text: '1.' },
      { kind: 'move', nodeId: 'n-e4', san: 'e4', ply: 1, depth: 0 },
      { kind: 'comment', nodeId: 'n-e4', text: 'захват центра', placement: 'after', depth: 0 },
      { kind: 'move', nodeId: 'n-e5', san: 'e5', ply: 2, depth: 0 },
    ];

    
    renderList(tokens);

    
    const note = document.querySelector('[data-move-note]');
    if (!note) throw new Error('Заметка не найдена');
    expect(note).toBeInTheDocument();
    expect(note).not.toHaveAttribute('data-node-id');
    expect(note).toHaveTextContent('захват центра');
    
    expect(note).toHaveTextContent('1. e4');
    
    const items = screen.getAllByRole('listitem');
    expect(items).toHaveLength(2);
    expect(items[0]).toHaveTextContent('e4');
    expect(items[1]).toHaveAttribute('data-move-note');
  });

  it('заметка называет свой ход: у белого — `12. Nf3`, у чёрного — `12... Nc6`', () => {
    
    const tokens: MoveListToken[] = [
      { kind: 'number', text: '12.' },
      { kind: 'move', nodeId: 'n-nf3', san: 'Nf3', ply: 23, depth: 0 },
      { kind: 'comment', nodeId: 'n-nf3', text: 'первый', placement: 'after', depth: 0 },
      { kind: 'move', nodeId: 'n-nc6', san: 'Nc6', ply: 24, depth: 0 },
      { kind: 'comment', nodeId: 'n-nc6', text: 'второй', placement: 'after', depth: 0 },
    ];

    
    renderList(tokens);

    
    const notes = document.querySelectorAll('[data-move-note]');
    expect(notes).toHaveLength(2);
    expect(notes[0]).toHaveTextContent('12. Nf3');
    expect(notes[1]).toHaveTextContent('12... Nc6');
  });

  it('текст «до хода» (шапка партии) стоит перед строкой хода', () => {
    
    const tokens: MoveListToken[] = [
      { kind: 'comment', nodeId: 'n-e4', text: 'разбор партии', placement: 'before', depth: 0 },
      { kind: 'number', text: '1.' },
      { kind: 'move', nodeId: 'n-e4', san: 'e4', ply: 1, depth: 0 },
    ];

    
    renderList(tokens);

    
    const items = screen.getAllByRole('listitem');
    expect(items[0]).toHaveTextContent('разбор партии');
    expect(items[1]).toHaveTextContent('e4');
  });

  it('вариация — отдельная строка в скобках и с отступом от главной линии', () => {
    
    const tokens: MoveListToken[] = [
      { kind: 'number', text: '1.' },
      { kind: 'move', nodeId: 'n-e4', san: 'e4', ply: 1, depth: 0 },
      { kind: 'open' },
      { kind: 'number', text: '1...' },
      { kind: 'move', nodeId: 'n-c5', san: 'c5', ply: 2, depth: 1 },
      { kind: 'close' },
      { kind: 'number', text: '1...' },
      { kind: 'move', nodeId: 'n-e5', san: 'e5', ply: 2, depth: 0 },
    ];

    
    renderList(tokens);

    
    const rows = screen.getAllByRole('listitem');
    expect(rows).toHaveLength(3);
    expect(rows[1].textContent).toBe('(1...c5)');
    expect(rows[1]).toHaveStyle({ paddingInlineStart: '16px' });
    expect(rows[2].textContent).toBe('1...e5');
  });

  it('текст внутри ветки приглушён: справка не спорит с комментарием линии', () => {
    
    const tokens: MoveListToken[] = [
      { kind: 'number', text: '1.' },
      { kind: 'move', nodeId: 'n-e4', san: 'e4', ply: 1, depth: 0 },
      { kind: 'comment', nodeId: 'n-e4', text: 'захват центра', placement: 'after', depth: 0 },
      { kind: 'open' },
      { kind: 'number', text: '1.' },
      { kind: 'move', nodeId: 'v:1', san: 'd4', ply: 1, depth: 1, fen: 'x' },
      { kind: 'comment', nodeId: 'v:1', text: 'ферзевая', placement: 'after', depth: 1 },
      { kind: 'close' },
    ];

    
    renderList(tokens);

    
    
    expect(screen.getByText('захват центра').closest('[data-move-note]')).toHaveClass('text-ink');
    expect(screen.getByText('ферзевая').closest('[data-move-note]')).toHaveClass('text-ink-2');
  });

  it('кнопка хода крупная: 36px по высоте, текст — шаг Machine (13px)', () => {
    renderList(lineTokens());

    expect(rowOf('e4')).toHaveClass('h-9');
    
    expect(rowOf('e4')).toHaveClass('text-[13px]');
  });

  it('ход чёрных без белого стоит сразу за номером — пустой колонки нет', () => {
    
    renderList([
      { kind: 'number', text: '1...' },
      { kind: 'move', nodeId: 'n-c6', san: 'Nc6', ply: 1, depth: 0 },
    ]);

    
    const row = screen.getByRole('listitem');
    expect(row.children).toHaveLength(2);
    expect(row.children[0]?.textContent).toBe('1...');
    expect(within(row).getByRole('button', { name: 'Nc6' })).toBeInTheDocument();
  });

  it('ход ветки кликается: по нему переходят к его позиции, как по ходу линии', () => {
    
    const tokens: MoveListToken[] = [
      { kind: 'number', text: '1.' },
      { kind: 'move', nodeId: 'n-e4', san: 'e4', ply: 1, depth: 0 },
      { kind: 'open' },
      { kind: 'number', text: '1.' },
      {
        kind: 'move',
        nodeId: 'v:1',
        san: 'd4',
        ply: 1,
        depth: 1,
        fen: 'rnbqkbnr/pppppppp/8/8/3P4/8/PPP1PPPP/RNBQKBNR b KQkq - 0 1',
        uci: 'd2d4',
      },
      { kind: 'close' },
    ];

    
    const { onJump } = renderList(tokens);
    fireEvent.click(screen.getByRole('button', { name: 'd4' }));

    
    expect(onJump).toHaveBeenCalledWith('v:1');
  });

  it('список без перехода — текст, а не кнопки, которые ничего не делают', () => {
    render(<MoveList tokens={lineTokens()} />);

    expect(screen.queryByRole('button', { name: 'e4' })).not.toBeInTheDocument();
    expect(screen.getByText('e4')).toBeInTheDocument();
  });
});

it('значок качества из PGN стоит вплотную к ходу: «Nf3?!»', () => {
  
  const tokens: MoveListToken[] = [
    { kind: 'number', text: '2.' },
    { kind: 'move', nodeId: 'n-nf3', san: 'Nf3', ply: 3, depth: 0, glyph: '?!' },
    { kind: 'move', nodeId: 'n-nc6', san: 'Nc6', ply: 4, depth: 0 },
  ];

  
  renderList(tokens);

  
  const row = screen.getByRole('button', { name: 'Nf3?!' });
  expect(row).toHaveAttribute('title', 'Nf3?!');
  expect(screen.queryByRole('button', { name: 'Nf3' })).not.toBeInTheDocument();
  
  expect(screen.getByRole('button', { name: 'Nc6' })).toBeInTheDocument();
});

describe('Список ходов: запись хода (настройка устройства)', () => {
  
  beforeEach(() => {
    useBoardExtrasStore.setState({ notation: 'short' });
  });

  it('полная запись: настройка добавляет клетку отправления к ходу', () => {
    
    const tokens: MoveListToken[] = [
      { kind: 'number', text: '1.' },
      { kind: 'move', nodeId: 'n-e4', san: 'e4', uci: 'e2e4', ply: 1, depth: 0 },
      { kind: 'move', nodeId: 'n-e5', san: 'e5', uci: 'e7e5', ply: 2, depth: 0 },
      { kind: 'move', nodeId: 'n-nf3', san: 'Nf3', uci: 'g1f3', ply: 3, depth: 0 },
    ];

    
    useBoardExtrasStore.setState({ notation: 'long' });
    renderList(tokens);

    
    const knight = screen.getByRole('button', { name: 'Ng1-f3' });
    expect(knight).toHaveAttribute('title', 'Ng1-f3');
    expect(screen.getByRole('button', { name: 'e2-e4' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'e7-e5' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Nf3' })).toBeNull();
  });
});

describe('Список ходов: строчная нотация (настройка устройства)', () => {
  
  beforeEach(() => {
    useBoardExtrasStore.setState({ listView: 'table' });
  });

  it('ходы идут потоком текста: номер и оба полухода стоят в строке', () => {
    
    useBoardExtrasStore.setState({ listView: 'inline' });
    renderList(lineTokens());

    
    const list = document.querySelector('[data-move-list] ol');
    expect(list?.textContent?.trim()).toMatch(/^1\. e4 e5 2\. Nf3$/);
    
    expect(screen.getAllByRole('listitem')[0]).toHaveClass('inline');
    expect(list).toHaveClass('font-mono');
    expect(list).not.toHaveClass('flex-col');
  });

  it('комментарий PGN стоит текстом в потоке, без подписи хода', () => {
    
    const tokens: MoveListToken[] = [
      { kind: 'number', text: '1.' },
      { kind: 'move', nodeId: 'n-e4', san: 'e4', ply: 1, depth: 0 },
      { kind: 'comment', nodeId: 'n-e4', text: 'захват центра', placement: 'after', depth: 0 },
      { kind: 'move', nodeId: 'n-e5', san: 'e5', ply: 2, depth: 0 },
    ];

    
    useBoardExtrasStore.setState({ listView: 'inline' });
    renderList(tokens);

    
    
    const note = document.querySelector<HTMLElement>('[data-move-note]');
    expect(note).toHaveClass('inline', 'font-sans');
    expect(note).toHaveTextContent('захват центра');
    expect(note?.textContent).not.toContain('e4');
  });

  it('переход по ходу и меню работают и в потоке', () => {
    
    useBoardExtrasStore.setState({ listView: 'inline' });
    const { onJump } = renderList(lineTokens());

    
    fireEvent.click(rowOf('Nf3'));
    fireEvent.contextMenu(rowOf('e5'));

    
    expect(onJump).toHaveBeenCalledWith('n-nf3');
    expect(screen.getByRole('menu')).toBeInTheDocument();
  });

  it('смена настройки перерисовывает список: таблица возвращается обратно', () => {
    
    renderList(lineTokens());
    const list = () => document.querySelector('[data-move-list] ol');
    expect(list()).toHaveClass('flex-col');

    
    act(() => useBoardExtrasStore.setState({ listView: 'inline' }));

    
    expect(list()).not.toHaveClass('flex-col');
    expect(screen.getAllByRole('listitem')[0]).toHaveClass('inline');
  });
});

it('оценка позиции из PGN стоит знаком рядом с ходом', () => {
  
  const tokens: MoveListToken[] = [
    { kind: 'number', text: '13.' },
    { kind: 'move', nodeId: 'n-bd2', san: 'Bd2', ply: 25, depth: 0 },
    { kind: 'move', nodeId: 'n-qa6', san: 'Qa6', ply: 26, depth: 0, evaluation: '⩱' },
  ];

  
  renderList(tokens);

  
  const row = screen.getByRole('button', { name: /Qa6/ });
  expect(row).toHaveTextContent('⩱');
  expect(row).toHaveAccessibleName(expect.stringContaining(STR.evaluation.blackSlight));
  
  expect(screen.getByRole('button', { name: 'Bd2' })).not.toHaveTextContent('⩱');
});

it('числовая оценка из записи стоит числом рядом с ходом', () => {
  
  const tokens: MoveListToken[] = [
    { kind: 'number', text: '9.' },
    { kind: 'move', nodeId: 'n-e4', san: 'e4', ply: 17, depth: 0, evalCp: 24 },
    { kind: 'move', nodeId: 'n-e5', san: 'e5', ply: 18, depth: 0, evalCp: -120 },
  ];

  
  renderList(tokens);

  
  
  const white = screen.getByRole('button', { name: /e4/ });
  expect(white).toHaveTextContent('+0.24');
  expect(white).toHaveAccessibleName(expect.stringContaining(`${STR.evaluation.record}: +0.24`));
  expect(screen.getByRole('button', { name: /e5/ })).toHaveTextContent('-1.20');
});

it('числовая оценка и знак из NAG живут вместе, а без оценки ход чистый', () => {
  
  const tokens: MoveListToken[] = [
    { kind: 'move', nodeId: 'n-nf3', san: 'Nf3', ply: 3, depth: 0, evalCp: 24, evaluation: '=' },
    { kind: 'move', nodeId: 'n-nc6', san: 'Nc6', ply: 4, depth: 0 },
  ];

  
  renderList(tokens);

  
  const row = screen.getByRole('button', { name: /Nf3/ });
  expect(row).toHaveTextContent('+0.24');
  expect(row).toHaveTextContent('=');
  expect(screen.getByRole('button', { name: 'Nc6' })).not.toHaveTextContent('+');
});

describe('Список ходов: одно меню и делегирование', () => {
  beforeEach(() => {
    menu.mounts = 0;
    menu.openers.length = 0;
  });

  it('меню монтируется один раз на список, строки — кнопки с data-node-id', () => {
    
    renderList(longTokens(50));

    
    expect(menu.mounts).toBe(1);
    expect(screen.getByRole('button', { name: 'Nf1' })).toHaveAttribute('data-node-id', 'n-1');
    expect(screen.getAllByRole('button')).toHaveLength(50);
  });

  it('правый клик открывает меню того хода, по которому щёлкнули', () => {
    
    const { onRemove } = renderList(lineTokens());

    
    fireEvent.contextMenu(rowOf('e5'));

    
    expect(
      screen.getByRole('menu', { name: `${STR.gameHistory.moveMenuTitle} · e5` }),
    ).toBeInTheDocument();
    fireEvent.click(screen.getByRole('menuitem', { name: REMOVE }));
    expect(onRemove).toHaveBeenCalledWith('n-e5');
  });

  it('«повысить до главной» появляется только когда это разрешено политикой', () => {
    
    renderList(lineTokens(), { menu: { canPromote: () => false } });

    
    fireEvent.contextMenu(rowOf('e4'));

    
    expect(screen.queryByRole('menuitem', { name: PROMOTE })).not.toBeInTheDocument();
    expect(screen.getByRole('menuitem', { name: REMOVE })).toBeInTheDocument();
  });

  it('контекст мимо хода меню не открывает', () => {
    
    renderList(lineTokens());
    const box = screen.getByRole('button', { name: 'e4' }).parentElement!;

    
    fireEvent.contextMenu(box);

    
    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
  });

  it('Shift+F10 открывает меню хода, который в фокусе', () => {
    
    renderList(lineTokens());
    const row = rowOf('e4');
    row.focus();

    
    fireEvent.keyDown(row, { key: 'F10', shiftKey: true });

    
    expect(
      screen.getByRole('menu', { name: `${STR.gameHistory.moveMenuTitle} · e4` }),
    ).toBeInTheDocument();
  });

  it('клик по ходу делегирован контейнеру и ведёт в его узел', () => {
    
    const { onJump } = renderList(lineTokens());

    
    fireEvent.click(rowOf('Nf3'));

    
    expect(onJump).toHaveBeenCalledWith('n-nf3');
  });

  it('клик/контекст мимо хода (по номеру или пустому месту) ничего не делают', () => {
    
    const { onJump } = renderList(lineTokens());
    const box = rowOf('e4').parentElement!;
    const number = screen.getByText('1.');

    
    fireEvent.click(number);
    fireEvent.click(box);

    
    expect(onJump).not.toHaveBeenCalled();
  });
});

describe('Список ходов: сравнение строк', () => {
  const band: MoveQualityBand = { id: 'good', maxLossCp: 35, tone: 'success' };
  const token = { kind: 'move', nodeId: 'n-e4', san: 'e4', ply: 1, depth: 0 } as const;
  const register = () => undefined;
  const row = (over: Partial<Parameters<typeof isSameMoveRow>[0]> = {}) => ({
    token: { ...token },
    quality: null,
    badge: null,
    isCurrent: false,
    interactive: true,
    hasMenu: true,
    view: 'table' as const,
    register,
    ...over,
  });

  it('те же значения в новых объектах токенов — строка не перерисовывается', () => {
    
    const prev = row();
    const next = row({ token: { ...token } });

    
    expect(isSameMoveRow(prev, next)).toBe(true);
  });

  it('новая строка или другой ход — перерисовываем', () => {
    
    expect(isSameMoveRow(row(), row({ token: { ...token, san: 'e5' } }))).toBe(false);
    expect(isSameMoveRow(row(), row({ isCurrent: true }))).toBe(false);
    expect(isSameMoveRow(row(), row({ quality: band }))).toBe(false);
  });

  it('смена оценки хода перерисовывает только бейдж', () => {
    
    const better: MoveQualityBand = { id: 'best', maxLossCp: 0, tone: 'success' };

    
    expect(isSameMoveRow(row({ quality: band }), row({ quality: { ...band } }))).toBe(true);
    expect(isSameMoveRow(row({ quality: band }), row({ quality: better }))).toBe(false);
  });

  it('смена вида списка перерисовывает строку: классы и обрезка зависят от вида', () => {
    
    expect(isSameMoveRow(row({ view: 'table' }), row({ view: 'inline' }))).toBe(false);
    expect(isSameMoveRow(row({ view: 'inline' }), row({ view: 'inline' }))).toBe(true);
  });
});

describe('Список ходов: значки оценки', () => {
  const band: MoveQualityBand = { id: 'best', maxLossCp: 0, tone: 'success' };

  it('по умолчанию значки видны: человек видит, как движок оценил ход', () => {
    
    useBoardExtrasStore.setState({ annotations: true });

    
    render(
      <MoveList tokens={longTokens(2)} qualities={new Map([['n-1', band]])} onJump={() => {}} />,
    );

    
    expect(screen.getByTitle(moveQualityLabel('best'))).toBeInTheDocument();
  });

  it('выключенные значки убирают пометки, не ломая список', () => {
    
    useBoardExtrasStore.setState({ annotations: false });

    
    render(
      <MoveList tokens={longTokens(2)} qualities={new Map([['n-1', band]])} onJump={() => {}} />,
    );

    
    expect(screen.getByRole('button', { name: 'Nf1' })).toBeInTheDocument();
    expect(screen.queryByTitle(moveQualityLabel('best'))).not.toBeInTheDocument();
  });
});

describe('Список ходов: прокрутка только списка', () => {
  
  it('смена показанного хода не трогает прокрутку страницы', () => {
    
    const scrollIntoView = vi.spyOn(Element.prototype, 'scrollIntoView');
    const list = (currentId: string) => (
      <MoveList
        tokens={longTokens(30)}
        qualities={new Map()}
        currentId={currentId}
        onJump={() => {}}
      />
    );
    const { rerender } = render(list('n-1'));

    
    rerender(list('n-30'));

    
    expect(scrollIntoView).not.toHaveBeenCalled();
    scrollIntoView.mockRestore();
  });

  it('ход ниже видимой части списка подтягивается прокруткой самого списка', () => {
    
    const { rerender } = render(
      <MoveList tokens={longTokens(30)} qualities={new Map()} currentId="n-1" onJump={() => {}} />,
    );
    const list = screen.getByRole('list');
    Object.defineProperty(list, 'scrollHeight', { value: 500, configurable: true });
    Object.defineProperty(list, 'clientHeight', { value: 100, configurable: true });
    const setScrollTop = vi.fn();
    vi.spyOn(list, 'getBoundingClientRect').mockReturnValue({ top: 100, bottom: 200 } as DOMRect);
    vi.spyOn(rowOf('Nf30'), 'getBoundingClientRect').mockReturnValue({
      top: 230,
      bottom: 260,
    } as DOMRect);
    
    
    Object.defineProperty(list, 'scrollTop', {
      get: () => 100,
      set: setScrollTop,
      configurable: true,
    });

    
    rerender(
      <MoveList tokens={longTokens(30)} qualities={new Map()} currentId="n-30" onJump={() => {}} />,
    );

    
    expect(setScrollTop).toHaveBeenCalledWith(160);
  });
});


const BLUNDER_MARK: MoveListAnnotation = {
  text: '??',
  title: 'грубая ошибка',
  className: 'text-label-blunder',
};

describe('Список ходов: метка режима', () => {
  it('рисует знак, цвет из токенов и полную подпись в подсказке', () => {
    
    render(
      <MoveList
        tokens={lineTokens()}
        onJump={() => {}}
        annotationOf={(nodeId) => (nodeId === 'n-e5' ? BLUNDER_MARK : null)}
      />,
    );

    
    const mark = screen.getByTitle(BLUNDER_MARK.title);
    expect(mark).toHaveTextContent('??');
    expect(mark).toHaveClass('text-label-blunder');
    expect(screen.getAllByTitle(BLUNDER_MARK.title)).toHaveLength(1);
  });

  it('без метки список рисует только ходы', () => {
    
    render(<MoveList tokens={lineTokens()} onJump={() => {}} />);

    
    expect(rowOf('e4')).toBeInTheDocument();
    expect(screen.queryByTitle(BLUNDER_MARK.title)).toBeNull();
  });

  
  it('коробка списка — containing block для абсолютных подписей меток', () => {
    
    render(
      <MoveList
        tokens={lineTokens()}
        onJump={() => {}}
        annotationOf={(nodeId) => (nodeId === 'n-e5' ? BLUNDER_MARK : null)}
      />,
    );

    
    const list = screen.getByRole('list');
    expect(list).toHaveClass('relative', 'overflow-y-auto');
    expect(list).toContainElement(screen.getByText(BLUNDER_MARK.title, { selector: '.sr-only' }));
  });
});


describe('Список ходов: шапка карточки', () => {
  const header = <span>движок</span>;

  it('шапка и список — одна коробка: рамка у карточки, список только прокручивается', () => {
    
    renderList(lineTokens(), { header });

    
    const headerNode = screen.getByText('движок');
    const list = screen.getByRole('list', { name: STR.gameHistory.title });
    const headerBox = headerNode.parentElement;
    expect(headerBox?.parentElement).toContainElement(list);
    expect(headerBox).toHaveClass('border-b');
    expect(headerBox?.parentElement).toHaveClass('border', 'max-h-[420px]');
    expect(list).not.toHaveClass('border');
    
    expect(headerNode.closest('ol')).toBeNull();
  });

  it('подписи «Ходы» над списком нет — имя списка читается диктором', () => {
    
    renderList(lineTokens(), { header });

    
    expect(screen.queryByText(STR.gameHistory.title)).toBeNull();
    expect(screen.getByRole('list', { name: STR.gameHistory.title })).toBeInTheDocument();
  });

  it('пустой список с шапкой остаётся коробкой: шапка в ней, а ходов и текста нет', () => {
    
    renderList([], { header });

    
    
    const panel = document.querySelector('[data-move-list]');
    expect(panel).toContainElement(screen.getByText('движок'));
    expect(panel).not.toHaveTextContent(/ход/i);
    expect(screen.queryByRole('list')).toBeNull();
  });

  it('пустой список без шапки держит коробку: у панели есть высота по умолчанию', () => {
    
    renderList([]);

    
    
    const panel = document.querySelector('[data-move-list]');
    const box = panel?.firstElementChild;
    expect(box).not.toBeNull();
    expect(box?.className).toContain('min-h-[420px]');
    expect(box?.className).toContain('max-h-[420px]');
    expect(panel).not.toHaveTextContent(/ход/i);
    expect(screen.queryByRole('list')).toBeNull();
  });
});
