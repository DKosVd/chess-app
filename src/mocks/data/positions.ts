import { pgnFromSans } from '@/lib/pgn';
import { fenToBoardSvg } from '@/lib/fen-svg';
import type { Position } from '@/api/session';
import type { SolutionTree } from '@/features/board/utils/solution';
import { demoVideo } from './videos';




type PositionSeed = Omit<Position, 'pgn'> & { solution: SolutionTree };


function seedLine(solution: SolutionTree): string[] {
  return solution.rootChildren.flatMap((node) => (node.san ? [node.san] : []));
}

const START_FEN = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';

const DEMO: PositionSeed[] = [
  {
    id: 'aaaaaaaa-bbbb-4ccc-8ddd-111111111111',
    fen: '7k/5Q2/6K1/8/8/8/8/8 w - - 0 1',
    sideToMove: 'w',
    topic: 'Мат в 1',
    editorialRating: 1200,
    questionTitle: 'Ферзевый мат',
    questionDescription: 'Поставь мат в один ход.',
    
    video: demoVideo(),
    solution: {
      rootChildren: [
        {
          id: 'p1n1',
          uciMove: 'f7g7',
          san: 'Qg7#',
          isDecisionPoint: true,
          children: [],
        },
      ],
    },
    status: 'PUBLISHED',
  },
  {
    id: 'aaaaaaaa-bbbb-4ccc-8ddd-222222222222',
    fen: START_FEN,
    sideToMove: 'w',
    topic: 'Ход белыми',
    editorialRating: 1000,
    questionTitle: 'Первый ход',
    questionDescription: 'Сделай сильнейший первый ход.',
    solution: {
      rootChildren: [
        {
          id: 'p2n1',
          uciMove: 'e2e4',
          san: 'e4',
          isDecisionPoint: true,
          children: [],
        },
      ],
    },
    status: 'PUBLISHED',
  },
  {
    id: 'aaaaaaaa-bbbb-4ccc-8ddd-333333333333',
    fen: '8/6P1/8/8/8/8/8/k6K w - - 0 1',
    sideToMove: 'w',
    topic: 'Пешечный эндшпиль',
    editorialRating: 1100,
    questionTitle: 'Превращение',
    questionDescription: 'Проведи пешку в ферзи.',
    solution: {
      rootChildren: [
        {
          id: 'p3n1',
          uciMove: 'g7g8q',
          san: 'g8=Q+',
          isDecisionPoint: true,
          children: [],
        },
      ],
    },
    status: 'PUBLISHED',
  },
  {
    id: 'aaaaaaaa-bbbb-4ccc-8ddd-444444444444',
    fen: '6k1/5ppp/8/8/8/8/8/R6K w - - 0 1',
    sideToMove: 'w',
    topic: 'Мат в 1',
    editorialRating: 1150,
    questionTitle: 'Ладейный мат',
    questionDescription: 'Поставь мат ладьёй по последней горизонтали.',
    solution: {
      rootChildren: [
        {
          id: 'p4n1',
          uciMove: 'a1a8',
          san: 'Ra8#',
          isDecisionPoint: true,
          children: [],
        },
      ],
    },
    status: 'PUBLISHED',
  },
  {
    id: 'aaaaaaaa-bbbb-4ccc-8ddd-555555555555',
    fen: '7k/8/7K/8/8/8/8/6Q1 w - - 0 1',
    sideToMove: 'w',
    topic: 'Мат в 1',
    editorialRating: 1250,
    questionTitle: 'Мат ферзём',
    questionDescription: 'Ферзь прижимает короля к краю доски.',
    solution: {
      rootChildren: [
        {
          id: 'p5n1',
          uciMove: 'g1g7',
          san: 'Qg7#',
          isDecisionPoint: true,
          children: [],
        },
      ],
    },
    status: 'PUBLISHED',
  },
  {
    id: 'aaaaaaaa-bbbb-4ccc-8ddd-666666666666',
    fen: '8/4P3/8/8/8/8/8/k1K5 w - - 0 1',
    sideToMove: 'w',
    topic: 'Пешечный эндшпиль',
    editorialRating: 1000,
    questionTitle: 'Ферзь из пешки',
    questionDescription: 'Проведи пешку до последней горизонтали.',
    solution: {
      rootChildren: [
        {
          id: 'p6n1',
          uciMove: 'e7e8q',
          san: 'e8=Q',
          isDecisionPoint: true,
          children: [],
        },
      ],
    },
    status: 'PUBLISHED',
  },
  {
    id: 'aaaaaaaa-bbbb-4ccc-8ddd-777777777777',
    fen: '6k1/8/6K1/8/8/8/8/4R3 w - - 0 1',
    sideToMove: 'w',
    topic: 'Мат в 1',
    editorialRating: 1300,
    questionTitle: 'Мат с фланга',
    questionDescription: 'Ладья матует по восьмой линии.',
    solution: {
      rootChildren: [
        {
          id: 'p7n1',
          uciMove: 'e1e8',
          san: 'Re8#',
          isDecisionPoint: true,
          children: [],
        },
      ],
    },
    status: 'PUBLISHED',
  },
  {
    id: 'aaaaaaaa-bbbb-4ccc-8ddd-888888888888',
    fen: '6k1/8/6K1/8/8/8/8/R7 w - - 0 1',
    sideToMove: 'w',
    topic: 'Мат в 1',
    editorialRating: 1350,
    questionTitle: 'Ладья по краю',
    questionDescription: 'Найди мат ладьёй по восьмой горизонтали.',
    solution: {
      rootChildren: [
        {
          id: 'p8n1',
          uciMove: 'a1a8',
          san: 'Ra8#',
          isDecisionPoint: true,
          children: [],
        },
      ],
    },
    status: 'PUBLISHED',
  },
  {
    id: 'aaaaaaaa-bbbb-4ccc-8ddd-999999999999',
    fen: '7k/5K2/6Q1/8/8/8/8/8 w - - 0 1',
    sideToMove: 'w',
    topic: 'Мат в 1',
    editorialRating: 1200,
    questionTitle: 'Ферзь и король',
    questionDescription: 'Ферзь ставит мат при поддержке короля.',
    solution: {
      rootChildren: [
        {
          id: 'p9n1',
          uciMove: 'g6g7',
          san: 'Qg7#',
          isDecisionPoint: true,
          children: [],
        },
      ],
    },
    status: 'PUBLISHED',
  },
  {
    id: 'aaaaaaaa-bbbb-4ccc-8ddd-aaaaaaaaaaaa',
    fen: '6k1/8/5K2/8/8/8/8/6Q1 w - - 0 1',
    sideToMove: 'w',
    topic: 'Мат в 1',
    editorialRating: 1250,
    questionTitle: 'Мат по диагонали',
    questionDescription: 'Ферзь закрывает все поля вокруг короля.',
    solution: {
      rootChildren: [
        {
          id: 'p10n1',
          uciMove: 'g1g7',
          san: 'Qg7#',
          isDecisionPoint: true,
          children: [],
        },
      ],
    },
    status: 'PUBLISHED',
  },
];


export const DEMO_POSITION_COMMENT =
  'Ферзь подходит с шахом вплотную: взятие невозможно — поле держит король.';


export const DEMO_POSITION_VARIATIONS: Record<string, string> = {
  
  'aaaaaaaa-bbbb-4ccc-8ddd-111111111111': ' (1. Qf8# {ферзь встаёт на f8 — тоже мат})',
  
  'aaaaaaaa-bbbb-4ccc-8ddd-222222222222': ' (1. d4 {тоже хороший ход, но решение — e4})',
};


export const DEMO_POSITION_MARKUP = ' [%cal Gf7g7] [%csl Gg7]';


const POSITION_PREVIEW_PX = 240;

export const DEMO_POSITIONS: Position[] = DEMO.map(({ solution, ...position }, index) => {
  const pgn = pgnFromSans(position.fen, seedLine(solution));
  
  const variation = DEMO_POSITION_VARIATIONS[position.id] ?? '';
  return {
    ...position,
    
    
    boardSvg: fenToBoardSvg(position.fen, POSITION_PREVIEW_PX) ?? null,
    pgn:
      index === 0
        ? `${pgn} {${DEMO_POSITION_COMMENT}${DEMO_POSITION_MARKUP}}${variation}`
        : `${pgn}${variation}`,
  };
});

export const DEMO_POSITION_IDS = DEMO_POSITIONS.map((p) => p.id);
