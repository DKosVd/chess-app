import type { DrillGame, DrillItem } from '@/api/drills';



const GAME_RUY: DrillGame = {
  white: 'Алехин, Александр',
  black: 'Капабланка, Хосе Рауль',
  whiteElo: 2600,
  blackElo: 2550,
  event: 'Матч на первенство мира',
  site: 'Буэнос-Айрес',
  eco: 'C90',
  opening: 'Ruy Lopez: закрытый вариант',
  timeControl: 'classical',
  result: '1-0',
  playedOn: '1927-09-16',
  url: 'https://lichess.org/broadcast/mock-alekhine-capablanca',
};

const GAME_QGD: DrillGame = {
  white: 'Каспаров, Гарри',
  black: 'Карпов, Анатолий',
  whiteElo: 2800,
  blackElo: 2750,
  event: 'Матч на первенство мира',
  site: 'Москва',
  eco: 'D37',
  opening: 'QGD: вариация с 4.Nf3',
  timeControl: 'classical',
  result: '1/2-1/2',
  playedOn: '1985-10-15',
  url: 'https://lichess.org/broadcast/mock-kasparov-karpov',
};


const INTUITION_ITEMS: DrillItem[] = [
  {
    id: 'd1000000-0000-4000-8000-000000000001',
    kind: 'INTUITION',
    rating: 1500,
    fen: '6k1/5ppp/8/8/8/8/5PPP/R5K1 w - - 0 1',
    colorToMove: 'w',
    topMove: { san: 'Ra8#', evaluation: 100, uci: 'a1a8' },
    evaluation: 10000,
    game: GAME_RUY,
  },
  {
    id: 'd1000000-0000-4000-8000-000000000002',
    kind: 'INTUITION',
    rating: 1500,
    fen: 'r3k2r/pp3ppp/8/8/8/8/PP3PPP/R3K2R w KQkq - 0 1',
    colorToMove: 'w',
    topMove: { san: 'O-O', evaluation: 0.2, uci: 'e1g1' },
    evaluation: 20,
    game: GAME_QGD,
  },
  {
    id: 'd1000000-0000-4000-8000-000000000003',
    kind: 'INTUITION',
    rating: 1500,
    fen: '4k3/8/8/8/8/8/4P3/4K3 w - - 0 1',
    colorToMove: 'w',
    topMove: { san: 'e4', evaluation: 0, uci: 'e2e4' },
    evaluation: 0,
  },
  
  
  
  {
    id: 'd1000000-0000-4000-8000-000000000004',
    kind: 'INTUITION',
    rating: 1500,
    fen: 'r5k1/5ppp/8/8/8/8/5PPP/6K1 b - - 0 1',
    colorToMove: 'b',
    topMove: { san: 'Ra1#', evaluation: 100, uci: 'a8a1' },
    evaluation: 10000,
    game: GAME_RUY,
  },
];


const QUIET_ITEMS: DrillItem[] = [
  {
    id: 'd2000000-0000-4000-8000-000000000001',
    kind: 'QUIET',
    rating: 1500,
    fen: 'r1bqk2r/pppp1ppp/2n2n2/2b1p3/2B1P3/2N2N2/PPPP1PPP/R1BQK2R w KQkq - 6 5',
    topMoves: [
      { san: 'd3', uci: 'd2d3', evaluation: 25 },
      { san: 'h3', uci: 'h2h3', evaluation: 15 },
      { san: 'a3', uci: 'a2a3', evaluation: 10 },
    ],
    game: GAME_RUY,
  },
  {
    id: 'd2000000-0000-4000-8000-000000000002',
    kind: 'QUIET',
    rating: 1500,
    fen: 'rnbqkb1r/pppp1ppp/5n2/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 2 3',
    topMoves: [
      { san: 'Nc3', uci: 'b1c3', evaluation: 20 },
      { san: 'd3', uci: 'd2d3', evaluation: 12 },
      { san: 'a3', uci: 'a2a3', evaluation: 5 },
    ],
  },
  {
    id: 'd2000000-0000-4000-8000-000000000003',
    kind: 'QUIET',
    rating: 1500,
    fen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',
    topMoves: [
      { san: 'e4', uci: 'e2e4', evaluation: 30 },
      { san: 'd4', uci: 'd2d4', evaluation: 28 },
      { san: 'Nf3', uci: 'g1f3', evaluation: 25 },
    ],
    game: GAME_QGD,
  },
];


const EVAL_ITEMS: DrillItem[] = [
  {
    id: 'd3000000-0000-4000-8000-000000000001',
    kind: 'EVAL',
    rating: 1500,
    fen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',
    evaluation: 25,
    bestMove: 'e4',
  },
  {
    id: 'd3000000-0000-4000-8000-000000000002',
    kind: 'EVAL',
    rating: 1500,
    fen: 'r1bqk2r/pppp1ppp/2n2n2/2b1p3/2B1P3/2N2N2/PPPP1PPP/R1BQK2R w KQkq - 6 5',
    evaluation: -60,
    bestMove: 'd3',
    game: GAME_RUY,
  },
  {
    id: 'd3000000-0000-4000-8000-000000000003',
    kind: 'EVAL',
    rating: 1500,
    fen: '6k1/5ppp/8/8/8/8/5PPP/R5K1 w - - 0 1',
    evaluation: 10000,
    bestMove: 'Ra8#',
    game: GAME_QGD,
  },
];


export const DEMO_GUESS_COMMENT =
  'Испанская партия: белые сразу берут центр и готовят слону выход на b5.';


export const DEMO_GUESS_MARKUP = ' [%cal Gf1b5] [%csl Gb5]';


export const DEMO_GUESS_REPLY_COMMENT =
  'Чёрные отвечают зеркально: пешка e5 готова поддержать прорыв d5.';
export const DEMO_GUESS_REPLY_MARKUP = ' [%cal Gd7d5] [%csl Gd5]';


const GUESS_RUY_PGN = `1. e4 {${DEMO_GUESS_COMMENT}${DEMO_GUESS_MARKUP}} e5 {${DEMO_GUESS_REPLY_COMMENT}${DEMO_GUESS_REPLY_MARKUP}} 2. Nf3 Nc6 3. Bb5 a6 4. Ba4 Nf6 5. O-O Be7 6. Re1 b5 7. Bb3 d6 8. c3 O-O 9. h3 Na5 10. Bc2 c5`;


const GUESS_ITEMS: DrillItem[] = [
  {
    id: 'd4000000-0000-4000-8000-000000000001',
    kind: 'GUESS',
    rating: 1500,
    pgn: GUESS_RUY_PGN,
    startPly: 0,
    game: GAME_RUY,
  },
  {
    id: 'd4000000-0000-4000-8000-000000000002',
    kind: 'GUESS',
    rating: 1500,
    pgn: '1. d4 d5 2. c4 e6 3. Nc3 Nf6 4. cxd5 exd5 5. Bg5 Be7 6. e3 O-O 7. Bd3 Nbd7 8. Nf3 Re8',
    startPly: 0,
    game: GAME_QGD,
  },
  
  {
    id: 'd4000000-0000-4000-8000-000000000003',
    kind: 'GUESS',
    rating: 1500,
    pgn: '1. e4 e5 2. Nf3 Nc6 3. Bb5 a6 4. Ba4 Nf6 5. O-O Be7 6. Re1 b5 7. Bb3 d6 8. c3 O-O 9. h3 Na5 10. Bc2 c5',
    startPly: 8,
    game: GAME_RUY,
  },
  
  {
    id: 'd4000000-0000-4000-8000-000000000004',
    kind: 'GUESS',
    rating: 1500,
    pgn: '1. d4 d5 2. c4 e6 3. Nc3 Nf6 4. cxd5 exd5 5. Bg5 Be7 6. e3 O-O 7. Bd3 Nbd7 8. Nf3 Re8',
    startPly: 1,
    game: GAME_QGD,
  },
];

export const DEMO_DRILLS: DrillItem[] = [
  ...INTUITION_ITEMS,
  ...QUIET_ITEMS,
  ...EVAL_ITEMS,
  ...GUESS_ITEMS,
];
