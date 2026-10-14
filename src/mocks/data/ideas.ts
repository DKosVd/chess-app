import type { Idea } from '@/api/catalog';
import { demoVideo } from './videos';




const IDEA_F7: Idea = {
  id: '06060606-0606-4606-8606-060606060606',
  date: '2026-09-04',
  title: 'Идея дня — слабость f7',
  body: 'В итальянской f7 — самая слабая точка: её защищает только король. Поэтому слон выходит на c4, а при случае конь прыгает на g5.',
  authorName: 'Strong Moves',
  fen: 'r1bqkbnr/pppp1ppp/2n5/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R b KQkq - 3 3',
  pgn: '1... Bc5 (1... Nf6) 2. Ng5 d5',
  status: 'PUBLISHED',
  
  video: demoVideo(),
};


const IDEA_DEVELOP: Idea = {
  id: '06060606-0606-4606-8606-060606060605',
  date: '2026-09-03',
  title: 'Развивайся быстро — выводи слона',
  body: 'После 1.e4 e5 2.Nf3 Nc6 у белых выбор: итальянский слон на c4 (цель — f7) или испанский на b5 (давление на коня c6). Оба хода развивают фигуру и ставят задачи чёрным.',
  authorName: 'Strong Moves',
  fen: 'r1bqkbnr/pppp1ppp/2n5/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 2 3',
  pgn: '1. Bc4 (1. Bb5) Nf6 2. d3',
  status: 'PUBLISHED',
};


const IDEA_CENTER: Idea = {
  id: '06060606-0606-4606-8606-060606060604',
  date: '2026-09-02',
  title: 'Борись за центр',
  body: 'Пешечный центр даёт пространство фигурам. e4 (или d4) — немедленная борьба за центр; боковые ходы пешками отдают инициативу сопернику.',
  authorName: 'Strong Moves',
  fen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',
  pgn: '1. e4 (1. d4) e5 2. Nf3',
  status: 'PUBLISHED',
};


const IDEA_CASTLE: Idea = {
  id: '06060606-0606-4606-8606-060606060603',
  date: '2026-09-01',
  title: 'Рокируйся вовремя',
  body: 'Король в центре — мишень. Короткая рокировка уводит короля в безопасность и вводит ладью в игру по линии f.',
  authorName: 'Strong Moves',
  fen: 'r1bqk1nr/pppp1ppp/2n5/2b1p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 4 4',
  pgn: '1. O-O (1. c3) Nf6 2. d3',
  status: 'PUBLISHED',
};


const IDEA_TODAY: Idea = {
  id: '06060606-0606-4606-8606-060606060607',
  date: new Date().toISOString().slice(0, 10),
  title: 'Идея дня — занимай центр сразу',
  body: 'Первый ход пешкой в центр (e4 или d4) отбирает у соперника половину доски: пешка держит центр, а слон и ферзь получают дорогу. Боковые ходы пешками ждут — и уступают инициативу.',
  authorName: 'Strong Moves',
  fen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',
  pgn: '1. e4 (1. d4) e5',
  status: 'PUBLISHED',
};


export const IDEA_ARCHIVE: Idea[] = [IDEA_TODAY, IDEA_F7, IDEA_DEVELOP, IDEA_CENTER, IDEA_CASTLE];


export const FREE_IDEA_LIMIT = 3;
