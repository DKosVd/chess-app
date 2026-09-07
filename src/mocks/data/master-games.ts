import type { MasterGame } from '@/api/catalog';
import type { SolutionNode } from '@/api/session';




let masterSeq = 0;
function n(uci: string, san: string, children: SolutionNode[] = []): SolutionNode {
  masterSeq += 1;
  return { id: `mg-${masterSeq}`, uciMove: uci, san, isDecisionPoint: false, children };
}

const START_FEN = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';


const IMMORTAL: MasterGame = {
  id: '07070707-0707-4707-8707-070707070701',
  title: 'Бессмертная партия',
  theme: 'атака на короля',
  style: 'атакующий',
  durationMinutes: 12,
  fen: START_FEN,
  pgn: '1.e4 e5 2.f4 exf4 3.Bc4 Qh4+ 4.Kf1',
  solution: {
    rootChildren: [
      n('e2e4', 'e4', [
        n('e7e5', 'e5', [
          n('f2f4', 'f4', [
            n('e5f4', 'exf4', [
              n('f1c4', 'Bc4', [
                n('d8h4', 'Qh4+', [n('e1f1', 'Kf1')]),
                n('g8f6', 'Nf6'),
              ]),
            ]),
          ]),
        ]),
      ]),
    ],
  },
  status: 'PUBLISHED',
};


const OPERA: MasterGame = {
  id: '07070707-0707-4707-8707-070707070702',
  title: 'Оперная партия',
  theme: 'жертва и атака',
  style: 'комбинационный',
  durationMinutes: 14,
  fen: START_FEN,
  pgn: '1.e4 e5 2.Nf3 d6 3.d4 Bg4 4.dxe5 Bxf3 5.Qxf3 dxe5 6.Bc4',
  solution: {
    rootChildren: [
      n('e2e4', 'e4', [
        n('e7e5', 'e5', [
          n('g1f3', 'Nf3', [
            n('d7d6', 'd6', [
              n('d2d4', 'd4', [
                n('c8g4', 'Bg4', [
                  n('d4e5', 'dxe5', [
                    n('g4f3', 'Bxf3', [
                      n('d1f3', 'Qxf3', [
                        n('d6e5', 'dxe5', [n('f1c4', 'Bc4', [n('g8f6', 'Nf6')])]),
                      ]),
                    ]),
                  ]),
                ]),
                n('e5d4', 'exd4'),
              ]),
            ]),
          ]),
        ]),
      ]),
    ],
  },
  status: 'PUBLISHED',
};


const GIUOCO: MasterGame = {
  id: '07070707-0707-4707-8707-070707070703',
  title: 'Итальянская партия: Giuoco Piano',
  theme: 'развитие и центр',
  style: 'позиционный',
  durationMinutes: 10,
  fen: START_FEN,
  pgn: '1.e4 e5 2.Nf3 Nc6 3.Bc4 Bc5 4.c3 Nf6 5.d3',
  solution: {
    rootChildren: [
      n('e2e4', 'e4', [
        n('e7e5', 'e5', [
          n('g1f3', 'Nf3', [
            n('b8c6', 'Nc6', [
              n('f1c4', 'Bc4', [
                n('f8c5', 'Bc5', [
                  n('c2c3', 'c3', [
                    n('g8f6', 'Nf6', [n('d2d3', 'd3')]),
                    n('d7d6', 'd6'),
                  ]),
                ]),
              ]),
            ]),
          ]),
        ]),
      ]),
    ],
  },
  status: 'PUBLISHED',
};


const SPANISH: MasterGame = {
  id: '07070707-0707-4707-8707-070707070704',
  title: 'Испанская партия',
  theme: 'давление на коня',
  style: 'позиционный',
  durationMinutes: 11,
  fen: START_FEN,
  pgn: '1.e4 e5 2.Nf3 Nc6 3.Bb5 a6 4.Ba4 Nf6 5.O-O Be7',
  solution: {
    rootChildren: [
      n('e2e4', 'e4', [
        n('e7e5', 'e5', [
          n('g1f3', 'Nf3', [
            n('b8c6', 'Nc6', [
              n('f1b5', 'Bb5', [
                n('a7a6', 'a6', [
                  n('b5a4', 'Ba4', [
                    n('g8f6', 'Nf6', [
                      n('e1g1', 'O-O', [n('f8e7', 'Be7')]),
                    ]),
                  ]),
                ]),
                n('g8f6', 'Nf6'),
              ]),
            ]),
          ]),
        ]),
      ]),
    ],
  },
  status: 'PUBLISHED',
};


const FOUR_KNIGHTS: MasterGame = {
  id: '07070707-0707-4707-8707-070707070705',
  title: 'Дебют четырёх коней',
  theme: 'симметрия и развитие',
  style: 'спокойный',
  durationMinutes: 10,
  fen: START_FEN,
  pgn: '1.e4 e5 2.Nf3 Nc6 3.Nc3 Nf6 4.Bb5 Bb4 5.O-O O-O 6.d3',
  solution: {
    rootChildren: [
      n('e2e4', 'e4', [
        n('e7e5', 'e5', [
          n('g1f3', 'Nf3', [
            n('b8c6', 'Nc6', [
              n('b1c3', 'Nc3', [
                n('g8f6', 'Nf6', [
                  n('f1b5', 'Bb5', [
                    n('f8b4', 'Bb4', [
                      n('e1g1', 'O-O', [n('e8g8', 'O-O', [n('d2d3', 'd3')])]),
                    ]),
                  ]),
                ]),
              ]),
            ]),
          ]),
        ]),
      ]),
    ],
  },
  status: 'PUBLISHED',
};


const QUEENS_GAMBIT: MasterGame = {
  id: '07070707-0707-4707-8707-070707070706',
  title: 'Ферзевый гамбит',
  theme: 'борьба за центр',
  style: 'позиционный',
  durationMinutes: 12,
  fen: START_FEN,
  pgn: '1.d4 d5 2.c4 e6 3.Nc3 Nf6 4.Bg5 Be7 5.e3 O-O',
  solution: {
    rootChildren: [
      n('d2d4', 'd4', [
        n('d7d5', 'd5', [
          n('c2c4', 'c4', [
            n('e7e6', 'e6', [
              n('b1c3', 'Nc3', [
                n('g8f6', 'Nf6', [
                  n('c1g5', 'Bg5', [
                    n('f8e7', 'Be7', [
                      n('e2e3', 'e3', [n('e8g8', 'O-O')]),
                    ]),
                  ]),
                ]),
              ]),
            ]),
            n('d5c4', 'dxc4'),
          ]),
        ]),
      ]),
    ],
  },
  status: 'PUBLISHED',
};


export const MASTER_GAMES: MasterGame[] = [
  IMMORTAL,
  OPERA,
  GIUOCO,
  SPANISH,
  FOUR_KNIGHTS,
  QUEENS_GAMBIT,
];


export const FREE_MASTER_GAME_LIMIT = 5;
