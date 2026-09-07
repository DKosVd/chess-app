import type { Idea } from '@/api/catalog';
import type { SolutionNode } from '@/api/session';




let ideaNodeSeq = 0;
function n(uci: string, san: string, children: SolutionNode[] = []): SolutionNode {
  ideaNodeSeq += 1;
  return { id: `idea-${ideaNodeSeq}`, uciMove: uci, san, isDecisionPoint: false, children };
}


const IDEA_F7: Idea = {
  id: '06060606-0606-4606-8606-060606060606',
  date: '2026-09-04',
  title: 'Идея дня — слабость f7',
  body: 'В итальянской f7 — самая слабая точка: её защищает только король. Поэтому слон выходит на c4, а при случае конь прыгает на g5.',
  authorName: 'Chess Platform',
  fen: 'r1bqkbnr/pppp1ppp/2n5/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R b KQkq - 3 3',
  solution: {
    rootChildren: [
      n('f8c5', 'Bc5', [
        n('f3g5', 'Ng5', [n('d7d5', 'd5')]),
      ]),
      n('g8f6', 'Nf6'),
    ],
  },
  status: 'PUBLISHED',
};


const IDEA_DEVELOP: Idea = {
  id: '06060606-0606-4606-8606-060606060605',
  date: '2026-09-03',
  title: 'Развивайся быстро — выводи слона',
  body: 'После 1.e4 e5 2.Nf3 Nc6 у белых выбор: итальянский слон на c4 (цель — f7) или испанский на b5 (давление на коня c6). Оба хода развивают фигуру и ставят задачи чёрным.',
  authorName: 'Chess Platform',
  fen: 'r1bqkbnr/pppp1ppp/2n5/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 2 3',
  solution: {
    rootChildren: [
      n('f1c4', 'Bc4', [
        n('g8f6', 'Nf6', [n('d2d3', 'd3')]),
      ]),
      n('f1b5', 'Bb5'),
    ],
  },
  status: 'PUBLISHED',
};


const IDEA_CENTER: Idea = {
  id: '06060606-0606-4606-8606-060606060604',
  date: '2026-09-02',
  title: 'Борись за центр',
  body: 'Пешечный центр даёт пространство фигурам. e4 (или d4) — немедленная борьба за центр; боковые ходы пешками отдают инициативу сопернику.',
  authorName: 'Chess Platform',
  fen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',
  solution: {
    rootChildren: [
      n('e2e4', 'e4', [
        n('e7e5', 'e5', [n('g1f3', 'Nf3')]),
      ]),
      n('d2d4', 'd4'),
    ],
  },
  status: 'PUBLISHED',
};


const IDEA_CASTLE: Idea = {
  id: '06060606-0606-4606-8606-060606060603',
  date: '2026-09-01',
  title: 'Рокируйся вовремя',
  body: 'Король в центре — мишень. Короткая рокировка уводит короля в безопасность и вводит ладью в игру по линии f.',
  authorName: 'Chess Platform',
  fen: 'r1bqk1nr/pppp1ppp/2n5/2b1p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 4 4',
  solution: {
    rootChildren: [
      n('e1g1', 'O-O', [
        n('g8f6', 'Nf6', [n('d2d3', 'd3')]),
      ]),
      n('c2c3', 'c3'),
    ],
  },
  status: 'PUBLISHED',
};


export const IDEA_ARCHIVE: Idea[] = [
  IDEA_F7,
  IDEA_DEVELOP,
  IDEA_CENTER,
  IDEA_CASTLE,
];


export const FREE_IDEA_LIMIT = 3;
