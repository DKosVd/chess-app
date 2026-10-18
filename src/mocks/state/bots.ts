import type { Bot } from '@/api/bots';


export const DEMO_BOTS: readonly Bot[] = [
  {
    id: 'b4000000-0000-4000-8000-000000000001',
    name: 'Гоша Гамбит',
    description: 'Отдаёт пешку за темп и верит, что ты не заметишь.',
    elo: 400,
    fen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',
    side: 'BLACK',
    timeControl: '10+5',
  },
  {
    id: 'b4000000-0000-4000-8000-000000000002',
    name: 'Баба Зина',
    description: 'Играет дворовым напором: лишь бы фигуры двигались.',
    elo: 700,
    fen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',
    side: 'WHITE',
    timeControl: '10+5',
  },
  {
    id: 'b4000000-0000-4000-8000-000000000003',
    name: 'Дядя Пат',
    description: 'Знает три дебюта и очень ими гордится.',
    elo: 1000,
    fen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',
    side: 'BLACK',
    timeControl: '5+5',
  },
  {
    id: 'b4000000-0000-4000-8000-000000000004',
    name: 'Лариса Ладья',
    description: 'Любит открытые линии и считает их лучше тебя.',
    elo: 1320,
    fen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',
    side: 'ANY',
    timeControl: '5+5',
  },
  {
    id: 'b4000000-0000-4000-8000-000000000005',
    name: 'Конь в вакууме',
    description: 'Всё видит ходом коня — даже когда его нет.',
    elo: 1600,
    fen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',
    side: 'BLACK',
    timeControl: '5+3',
  },
  {
    id: 'b4000000-0000-4000-8000-000000000006',
    name: 'Фарфоровая королева',
    description: 'Аккуратно доводит партию до выигранного эндшпиля.',
    elo: 1900,
    fen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',
    side: 'WHITE',
    timeControl: '5+3',
  },
  {
    id: 'b4000000-0000-4000-8000-000000000007',
    name: 'Маэстро Мат',
    description: 'Не отдаёт фигуру просто так и всегда доводит атаку.',
    elo: 2300,
    fen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',
    side: 'BLACK',
    timeControl: '3+2',
  },
  {
    id: 'b4000000-0000-4000-8000-000000000008',
    name: 'Эндшпильный Эдик',
    description: 'Забирает партию в окончании — считает его лучше тебя.',
    elo: 2700,
    fen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',
    side: 'WHITE',
    timeControl: '3+2',
  },
  {
    id: 'b4000000-0000-4000-8000-000000000009',
    name: 'Циклоп-22',
    description: 'Считает на двадцать два полухода и не даёт взять ход назад.',
    elo: 3000,
    fen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',
    side: 'BLACK',
    timeControl: '3+2',
  },
];


export function botById(id: string): Bot | null {
  return DEMO_BOTS.find((bot) => bot.id === id) ?? null;
}
