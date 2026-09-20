


const MOTIF_NAMES: Readonly<Record<string, string>> = {
  
  mateIn1: 'Мат в 1',
  mateIn2: 'Мат в 2',
  mateIn3: 'Мат в 3',
  mateIn4: 'Мат в 4',
  mateIn5: 'Мат в 5',
  backRankMate: 'Мат по последней горизонтали',
  smotheredMate: 'Спёртый мат',
  anastasiaMate: 'Мат Анастасии',
  arabianMate: 'Арабский мат',
  bodenMate: 'Мат Бодена',
  dovetailMate: 'Ласточкин мат',
  hookMate: 'Крючковый мат',
  doubleBishopMate: 'Мат двумя слонами',
  
  fork: 'Вилка',
  pin: 'Связка',
  skewer: 'Сквозной удар',
  discoveredAttack: 'Открытое нападение',
  doubleCheck: 'Двойной шах',
  xRayAttack: 'Рентген',
  hangingPiece: 'Незащищённая фигура',
  trappedPiece: 'Пойманная фигура',
  capturingDefender: 'Снятие защитника',
  deflection: 'Отвлечение',
  attraction: 'Завлечение',
  clearance: 'Освобождение линии',
  interference: 'Перекрытие',
  overloadedPiece: 'Перегруженная фигура',
  sacrifice: 'Жертва',
  quietMove: 'Тихий ход',
  zwischenzug: 'Промежуточный ход',
  intermezzo: 'Промежуточный ход',
  advancedPawn: 'Проходная пешка',
  promotion: 'Превращение',
  underPromotion: 'Недооценённое превращение',
  enPassant: 'Взятие на проходе',
  castling: 'Рокировка',
  
  opening: 'Дебют',
  middlegame: 'Миттельшпиль',
  endgame: 'Эндшпиль',
  rookEndgame: 'Ладейный эндшпиль',
  pawnEndgame: 'Пешечный эндшпиль',
  queenEndgame: 'Ферзевый эндшпиль',
  bishopEndgame: 'Слоновый эндшпиль',
  knightEndgame: 'Коневой эндшпиль',
  queenRookEndgame: 'Ферзь против ладьи',
  
  kingsideAttack: 'Атака на королевском фланге',
  queensideAttack: 'Атака на ферзевом фланге',
  attackingF2F7: 'Атака на f2/f7',
  exposedKing: 'Открытый король',
  defensiveMove: 'Защитный ход',
  perpetualCheck: 'Вечный шах',
  stalemate: 'Пат',
  zugzwang: 'Цугцванг',
  
  crushing: 'Разгром',
  advantage: 'Перевес',
  equalizing: 'Уравнение',
  oneMove: 'В один ход',
  short: 'Короткая',
  long: 'Длинная',
  veryLong: 'Очень длинная',
  master: 'Мастер',
  masterVsMaster: 'Мастер против мастера',
  superGM: 'Супергроссмейстеры',
};


export function motifLabel(token: string): string {
  return MOTIF_NAMES[token] ?? token;
}


export function openingLabel(token: string): string {
  return token.replace(/_/g, ' ');
}
