import type { MasterGame } from '@/api/catalog';
import { DEMO_VIDEO_URL } from './videos';



const START_FEN = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';


const IMMORTAL: MasterGame = {
  id: '07070707-0707-4707-8707-070707070701',
  title: 'Бессмертная партия',
  theme: 'атака на короля',
  style: 'атакующий',
  durationMinutes: 12,
  fen: START_FEN,
  pgn: '1. e4 e5 2. f4 exf4 3. Bc4 Qh4+ (3... Nf6) 4. Kf1',
  status: 'PUBLISHED',
  
  videoId: DEMO_VIDEO_URL,
};


const OPERA: MasterGame = {
  id: '07070707-0707-4707-8707-070707070702',
  title: 'Оперная партия',
  theme: 'жертва и атака',
  style: 'комбинационный',
  durationMinutes: 14,
  fen: START_FEN,
  pgn: '1. e4 e5 2. Nf3 d6 3. d4 Bg4 (3... exd4) 4. dxe5 Bxf3 5. Qxf3 dxe5 6. Bc4 Nf6',
  status: 'PUBLISHED',
};


const GIUOCO: MasterGame = {
  id: '07070707-0707-4707-8707-070707070703',
  title: 'Итальянская партия: Giuoco Piano',
  theme: 'развитие и центр',
  style: 'позиционный',
  durationMinutes: 10,
  fen: START_FEN,
  pgn: '1. e4 e5 2. Nf3 Nc6 3. Bc4 Bc5 4. c3 Nf6 (4... d6) 5. d3',
  status: 'PUBLISHED',
};


const SPANISH: MasterGame = {
  id: '07070707-0707-4707-8707-070707070704',
  title: 'Испанская партия',
  theme: 'давление на коня',
  style: 'позиционный',
  durationMinutes: 11,
  fen: START_FEN,
  pgn: '1. e4 e5 2. Nf3 Nc6 3. Bb5 a6 (3... Nf6) 4. Ba4 Nf6 5. O-O Be7',
  status: 'PUBLISHED',
};


const FOUR_KNIGHTS: MasterGame = {
  id: '07070707-0707-4707-8707-070707070705',
  title: 'Дебют четырёх коней',
  theme: 'симметрия и развитие',
  style: 'спокойный',
  durationMinutes: 10,
  fen: START_FEN,
  pgn: '1. e4 e5 2. Nf3 Nc6 3. Nc3 Nf6 4. Bb5 Bb4 5. O-O O-O (5... Bxc3) 6. d3',
  status: 'PUBLISHED',
};


const QUEENS_GAMBIT: MasterGame = {
  id: '07070707-0707-4707-8707-070707070706',
  title: 'Ферзевый гамбит',
  theme: 'борьба за центр',
  style: 'позиционный',
  durationMinutes: 12,
  fen: START_FEN,
  pgn: '1. d4 d5 2. c4 e6 (2... dxc4) 3. Nc3 Nf6 4. Bg5 Be7 5. e3 O-O',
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
