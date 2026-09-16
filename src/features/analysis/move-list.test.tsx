import { useEffect, type ReactElement, type ReactNode } from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { MoveQualityBand } from '@/lib/move-quality';
import type { MoveListToken } from '@/lib/move-tree';
import { STR } from '@/ui/strings';
import { isSameMoveRow, MoveList, type MoveListMenu } from './move-list';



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

const PROMOTE = STR.analysisBoard.movePromote;
const REMOVE = STR.analysisBoard.moveRemove;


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

function renderList(tokens: MoveListToken[], over: { menu?: Partial<MoveListMenu> } = {}) {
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
    />,
  );
  return { onJump, onPromote, onRemove };
}

const rowOf = (san: string) => screen.getByRole('button', { name: san });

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
      screen.getByRole('menu', { name: `${STR.analysisBoard.moveMenuTitle} · e5` }),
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
      screen.getByRole('menu', { name: `${STR.analysisBoard.moveMenuTitle} · e4` }),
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
    isCurrent: false,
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
});
