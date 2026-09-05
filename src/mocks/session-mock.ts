import { ApiError } from '@/lib/api';
import { HTTP_STATUS } from '@/constants';
import type { Position, Session, SessionAttempt, TrainingCategory } from '@/api/session';
import { currentMockUserId } from '@/mocks/mock-user';
import { progressMock } from '@/mocks/progress-mock';



const START_FEN = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';

export const DEMO_POSITIONS: Position[] = [
  {
    id: 'aaaaaaaa-bbbb-4ccc-8ddd-111111111111',
    fen: '7k/5Q2/6K1/8/8/8/8/8 w - - 0 1',
    sideToMove: 'w',
    category: 'TACTICS',
    topic: 'Мат в 1',
    editorialRating: 1200,
    questionTitle: 'Ферзевый мат',
    questionDescription: 'Поставь мат в один ход.',
    keyIdea: 'Ферзь становится рядом с королём под защитой своего.',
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
    category: 'TACTICS',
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
    category: 'ENDGAME',
    topic: 'Пешечный эндшпиль',
    editorialRating: 1100,
    questionTitle: 'Превращение',
    questionDescription: 'Проведи пешку в ферзи.',
    keyIdea: 'Превращение с шахом — простейший выигрыш.',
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
    category: 'TACTICS',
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
    category: 'TACTICS',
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
    category: 'ENDGAME',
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
    category: 'TACTICS',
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
];

export const DEMO_POSITION_IDS = DEMO_POSITIONS.map((p) => p.id);

function newSession(type: Session['type'], positionIds: string[]): Session {
  return {
    id: crypto.randomUUID(),
    type,
    currentIndex: 0,
    positionIds,
    startedAt: new Date().toISOString(),
    finishedAt: null,
  };
}

const sessions = new Map<string, Session>();


export interface SessionCompletion {
  userId: string | null;
  type: Session['type'];
  attempts: SessionAttempt[];
}

type SessionEffect = (completion: SessionCompletion) => void;

const sessionEffects: SessionEffect[] = [];


export function registerSessionEffect(effect: SessionEffect): void {
  sessionEffects.push(effect);
}


registerSessionEffect(({ userId, attempts }) => progressMock.applySession(userId, attempts));

export const sessionMock = {
  
  async startWithIds(type: Session['type'], positionIds: string[]): Promise<Session> {
    const session = newSession(type, positionIds);
    sessions.set(session.id, session);
    return session;
  },

  async startTrainingRoom(_category: TrainingCategory, _volume = 10): Promise<Session> {
    return sessionMock.startWithIds('TRAINING_ROOM', DEMO_POSITION_IDS);
  },

  async startDailyPlan(): Promise<Session> {
    const session = await sessionMock.startWithIds('DAILY_PLAN', DEMO_POSITION_IDS);
    session.metadata = { date: new Date().toISOString().slice(0, 10) };
    return session;
  },

  async getPosition(id: string): Promise<Position> {
    const position = DEMO_POSITIONS.find((p) => p.id === id);
    if (!position) {
      throw new ApiError('Position not found', HTTP_STATUS.NOT_FOUND);
    }
    return position;
  },

  async complete(sessionId: string, attempts: SessionAttempt[]): Promise<Session> {
    const session = sessions.get(sessionId);
    if (!session) {
      throw new ApiError('Session not found', HTTP_STATUS.NOT_FOUND);
    }
    
    
    const userId = currentMockUserId();
    for (const effect of sessionEffects) {
      effect({ userId, type: session.type, attempts });
    }
    session.finishedAt = new Date().toISOString();
    return session;
  },
};
