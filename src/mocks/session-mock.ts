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
];

export const DEMO_POSITION_IDS = DEMO_POSITIONS.map((p) => p.id);

function newSession(type: Session['type']): Session {
  return {
    id: crypto.randomUUID(),
    type,
    currentIndex: 0,
    positionIds: DEMO_POSITION_IDS,
    startedAt: new Date().toISOString(),
    finishedAt: null,
  };
}

const sessions = new Map<string, Session>();

export const sessionMock = {
  async startTrainingRoom(_category: TrainingCategory, _volume = 10): Promise<Session> {
    const session = newSession('TRAINING_ROOM');
    sessions.set(session.id, session);
    return session;
  },

  async startDailyPlan(): Promise<Session> {
    const session = newSession('DAILY_PLAN');
    session.metadata = { date: new Date().toISOString().slice(0, 10) };
    sessions.set(session.id, session);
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
    
    progressMock.applySession(currentMockUserId(), attempts);
    session.finishedAt = new Date().toISOString();
    return session;
  },
};
