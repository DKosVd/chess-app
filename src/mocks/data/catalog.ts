import type {
  CourseCard,
  CourseChapter,
  CourseMove,
  CoursePage,
  CourseVariation,
} from '@/api/catalog';



const START_FEN = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';

function mv(san: string, uci: string, key: boolean, comment?: string): CourseMove {
  return { san, uci, key, comment: comment ?? null };
}


const COURSE_1111: CoursePage = {
  id: '11111111-1111-4111-8111-111111111111',
  title: 'Тактика: вилки и связки',
  description: 'MoveTrainer-курс. Каждая вариация — позиция, где ты играешь ключевой ход.',
  authorName: 'Chess Platform',
  kind: 'TACTICS',
  color: 'BOTH',
  language: 'ru',
  ratingMin: 800,
  ratingMax: 1600,
  coverUrl: null,
  tags: ['tactics', 'fork', 'pin'],
  estimatedMinutes: 45,
  premium: false,
  priceCents: null,
  chapterCount: 2,
  variationCount: 3,
  progressPercent: 0,
  status: 'PUBLISHED',
  chapters: [
    {
      id: '11111111-1111-4111-8111-111111111101',
      title: 'Вилки конём',
      description: 'Конь с шахом нападает сразу на две фигуры.',
      variations: [
        {
          id: '11111111-1111-4111-8111-111111111111',
          title: 'Конь на c7 — вилка на короля и ладью',
          fen: 'r3k3/8/8/3N4/8/8/8/6K1 w - - 0 1',
          sideToMove: 'w',
          pgn: null,
          text: 'Конь прыгает на c7 с шахом: король e8 и ладья a8 под ударом.',
          videoId: null,
          positionIds: [],
          moves: [mv('Nc7+', 'd5c7', true, 'Вилка: ладья a8 не защищена — чёрные теряют её.')],
        },
        {
          id: '11111111-1111-4111-8111-111111111112',
          title: 'Вилка на короля и ферзя',
          fen: '4k3/5q2/8/1N6/8/8/8/6K1 w - - 0 1',
          sideToMove: 'w',
          pgn: null,
          text: 'Конь идёт на d6 с шахом — король e8 и ферзь f7 атакованы.',
          videoId: null,
          positionIds: [],
          moves: [
            mv('Nd6+', 'b5d6', true, 'Шах королю — ферзь f7 остаётся без защиты и теряется.'),
          ],
        },
      ],
    },
    {
      id: '11111111-1111-4111-8111-111111111102',
      title: 'Связки',
      description: 'Слон связывает фигуру — она не может уйти.',
      variations: [
        {
          id: '11111111-1111-4111-8111-111111111113',
          title: 'Связка коня слоном',
          fen: 'r2qk3/5p2/5n2/8/8/8/8/2B1K3 w - - 0 1',
          sideToMove: 'w',
          pgn: null,
          text: 'Слон выходит на g5 и связывает коня f6 с ферзём d8.',
          videoId: null,
          positionIds: [],
          moves: [
            mv('Bg5', 'c1g5', true, 'Конь f6 прикован к ферзю — чёрным непросто защитить узел.'),
          ],
        },
      ],
    },
  ],
  progress: {
    courseId: '11111111-1111-4111-8111-111111111111',
    learned: 1,
    total: 3,
    due: 2,
    percent: 33,
    
    
    variations: [
      {
        variationId: '11111111-1111-4111-8111-111111111111',
        status: 'TRAINED',
        trainedCount: 2,
        lastTrainedAt: '2026-09-01T10:00:00.000Z',
      },
    ],
  },
};


const COURSE_2222: CoursePage = {
  id: '22222222-2222-4222-8222-222222222222',
  title: 'Эндшпиль: король и пешка',
  description: 'Простейшие пешечные окончания: проводим пешку при поддержке короля.',
  authorName: 'Chess Platform',
  kind: 'ENDGAME',
  color: 'WHITE',
  language: 'ru',
  ratingMin: 800,
  ratingMax: 1400,
  coverUrl: null,
  tags: ['endgame', 'pawn', 'promotion'],
  estimatedMinutes: 30,
  premium: false,
  priceCents: null,
  chapterCount: 1,
  variationCount: 2,
  progressPercent: 0,
  status: 'PUBLISHED',
  chapters: [
    {
      id: '22222222-2222-4222-8222-222222222201',
      title: 'Проведение пешки',
      description: 'Пешка идёт в ферзи — веди её при поддержке короля.',
      variations: [
        {
          id: '22222222-2222-4222-8222-222222222211',
          title: 'Проводим пешку в ферзи',
          fen: '8/2KPk3/8/8/8/8/8/8 w - - 0 1',
          sideToMove: 'w',
          pgn: null,
          text: 'Король на c7 поддерживает пешку — смело в ферзи.',
          videoId: null,
          positionIds: [],
          moves: [mv('d8=Q+', 'd7d8q', true, 'Ферзь под защитой короля — чёрные не бьют.')],
        },
        {
          id: '22222222-2222-4222-8222-222222222212',
          title: 'Последний рывок',
          fen: '1k6/3P4/4K3/8/8/8/8/8 w - - 0 1',
          sideToMove: 'w',
          pgn: null,
          text: 'Пешке остался один шаг — превращайся.',
          videoId: null,
          positionIds: [],
          moves: [mv('d8=Q+', 'd7d8q', true, 'Ферзь с шахом — чёрный король в углу без защиты.')],
        },
      ],
    },
  ],
  progress: {
    courseId: '22222222-2222-4222-8222-222222222222',
    learned: 0,
    total: 2,
    due: 2,
    percent: 0,
    variations: [],
  },
};


const COURSE_3333: CoursePage = {
  id: '33333333-3333-4333-8333-333333333333',
  title: 'Расчёт: дерево вариантов',
  description: 'Считай размены и короткие форсированные линии до конца.',
  authorName: 'Chess Platform',
  kind: 'CALCULATION',
  color: 'WHITE',
  language: 'ru',
  ratingMin: 1000,
  ratingMax: 1700,
  coverUrl: null,
  tags: ['calculation', 'exchange'],
  estimatedMinutes: 35,
  premium: false,
  priceCents: null,
  chapterCount: 1,
  variationCount: 2,
  progressPercent: 0,
  status: 'PUBLISHED',
  chapters: [
    {
      id: '33333333-3333-4333-8333-333333333301',
      title: 'Размены в центре',
      description: 'Досчитай размен до конца и убедись, что он в твою пользу.',
      variations: [
        {
          id: '33333333-3333-4333-8333-333333333311',
          title: 'Центральный размен',
          fen: '4k3/3n4/8/4p3/3P4/8/8/4K3 w - - 0 1',
          sideToMove: 'w',
          pgn: null,
          text: 'Бей на e5 — после ответного Nxe5 позиция ровная, но ты считал линию.',
          videoId: null,
          positionIds: [],
          moves: [
            mv('dxe5', 'd4e5', true, 'Пешка берёт в центре — соперник обязан ответить.'),
            mv('Nxe5', 'd7e5', false, 'Конь отыгрывает пешку — линия посчитана.'),
          ],
        },
        {
          id: '33333333-3333-4333-8333-333333333312',
          title: 'Пешка против коня',
          fen: '4k3/8/5n2/3p4/4P3/5N2/8/4K3 w - - 0 1',
          sideToMove: 'w',
          pgn: null,
          text: 'Пешка e4 бьёт на d5 — конь f6 отыгрывает.',
          videoId: null,
          positionIds: [],
          moves: [
            mv('exd5', 'e4d5', true, 'Размен в центре открывает линии.'),
            mv('Nxd5', 'f6d5', false, 'Конь возвращает материал — позиция равная.'),
          ],
        },
      ],
    },
  ],
  progress: {
    courseId: '33333333-3333-4333-8333-333333333333',
    learned: 0,
    total: 2,
    due: 2,
    percent: 0,
    variations: [],
  },
};


const COURSE_4444: CoursePage = {
  id: '44444444-4444-4444-8444-444444444444',
  title: 'Итальянская партия: белыми',
  description:
    'Репертуар белыми. MoveTrainer спрашивает твои ходы, ответы чёрных показываются сами.',
  authorName: 'Chess Platform',
  kind: 'OPENING',
  color: 'WHITE',
  language: 'ru',
  ratingMin: 1200,
  ratingMax: 2000,
  coverUrl: null,
  tags: ['opening', 'italian', 'giuoco-piano'],
  estimatedMinutes: 90,
  premium: true,
  priceCents: 1990,
  chapterCount: 1,
  variationCount: 2,
  progressPercent: 0,
  status: 'PUBLISHED',
  chapters: [
    {
      id: '44444444-4444-4444-8444-444444444401',
      title: 'Giuoco Piano',
      description: '3...Bc5. Тихая итальянская с c3 и d3.',
      variations: [
        {
          id: '44444444-4444-4444-8444-444444444411',
          title: 'Главная линия 4.c3 Nf6 5.d3',
          fen: START_FEN,
          sideToMove: 'w',
          pgn: '1.e4 e5 2.Nf3 Nc6 3.Bc4 Bc5 4.c3 Nf6 5.d3',
          text: 'После 3...Bc5 готовим d4 через c3.',
          videoId: null,
          positionIds: [],
          moves: [
            mv('e4', 'e2e4', true, 'Открываем слона и ферзя.'),
            mv('e5', 'e7e5', false),
            mv('Nf3', 'g1f3', true, 'Нападаем на e5.'),
            mv('Nc6', 'b8c6', false),
            mv('Bc4', 'f1c4', true, 'Слон целится в f7.'),
            mv('Bc5', 'f8c5', false),
            mv('c3', 'c2c3', true, 'Готовим d2-d4.'),
            mv('Nf6', 'g8f6', false),
            mv('d3', 'd2d3', true, 'Спокойная расстановка: пешка остаётся на d3.'),
          ],
        },
        {
          id: '44444444-4444-4444-8444-444444444412',
          title: 'Итальянская: защита двух коней',
          fen: START_FEN,
          sideToMove: 'w',
          pgn: '1.e4 e5 2.Nf3 Nc6 3.Bc4 Nf6 4.d3',
          text: '3...Nf6 — боевая альтернатива Giuoco Piano.',
          videoId: null,
          positionIds: [],
          moves: [
            mv('e4', 'e2e4', true),
            mv('e5', 'e7e5', false),
            mv('Nf3', 'g1f3', true),
            mv('Nc6', 'b8c6', false),
            mv('Bc4', 'f1c4', true, 'Итальянский слон нацелен на f7.'),
            mv('Nf6', 'g8f6', false),
            mv('d3', 'd2d3', true, 'Надёжное развитие: держим пешечный центр.'),
          ],
        },
      ],
    },
  ],
  progress: {
    courseId: '44444444-4444-4444-8444-444444444444',
    learned: 0,
    total: 2,
    due: 2,
    percent: 0,
    variations: [],
  },
};


const COURSE_5555: CoursePage = {
  id: '55555555-5555-4555-8555-555555555555',
  title: 'Защита: как не проиграть в цейтноте',
  description: 'Надёжные дебюты за чёрных: минимум теории, максимум прочных позиций.',
  authorName: 'Chess Platform',
  kind: 'DEFENSE',
  color: 'BLACK',
  language: 'ru',
  ratingMin: 1000,
  ratingMax: 1800,
  coverUrl: null,
  tags: ['defense', 'opening', 'black'],
  estimatedMinutes: 60,
  premium: true,
  priceCents: 1990,
  chapterCount: 1,
  variationCount: 2,
  progressPercent: 0,
  status: 'PUBLISHED',
  chapters: [
    {
      id: '55555555-5555-4555-8555-555555555501',
      title: 'Надёжные дебюты за чёрных',
      description: 'Ходы белых показываются сами — твои ходы спрашиваются.',
      variations: [
        {
          id: '55555555-5555-4555-8555-555555555511',
          title: 'Русская партия (за чёрных)',
          fen: START_FEN,
          sideToMove: 'w',
          pgn: '1.e4 e5 2.Nf3 Nf6',
          text: 'Петров: сразу уравниваем — конь на f6 борется за центр.',
          videoId: null,
          positionIds: [],
          moves: [
            mv('e4', 'e2e4', false, 'Белые занимают центр.'),
            mv('e5', 'e7e5', true, 'Отвечаем симметрично.'),
            mv('Nf3', 'g1f3', false, 'Белые нападают на e5.'),
            mv('Nf6', 'g8f6', true, 'Русская партия: не защищаем, а контратакуем пешку e4.'),
          ],
        },
        {
          id: '55555555-5555-4555-8555-555555555512',
          title: 'Каро-Канн (за чёрных)',
          fen: START_FEN,
          sideToMove: 'w',
          pgn: '1.e4 c6 2.d4 d5',
          text: 'Каро-Канн: крепкая пешечная структура и надёжный король.',
          videoId: null,
          positionIds: [],
          moves: [
            mv('e4', 'e2e4', false),
            mv('c6', 'c7c6', true, 'Подготавливаем d7-d5.'),
            mv('d4', 'd2d4', false),
            mv('d5', 'd7d5', true, 'Бьёмся за центр с пешкой c6.'),
          ],
        },
      ],
    },
  ],
  progress: {
    courseId: '55555555-5555-4555-8555-555555555555',
    learned: 0,
    total: 2,
    due: 2,
    percent: 0,
    variations: [],
  },
};

export const COURSE_PAGES: CoursePage[] = [
  COURSE_1111,
  COURSE_2222,
  COURSE_3333,
  COURSE_4444,
  COURSE_5555,
];


function toCard(page: CoursePage): CourseCard {
  const { chapters: _chapters, progress: _progress, ...card } = page;
  return card;
}

export const CATALOG_COURSE_CARDS: CourseCard[] = COURSE_PAGES.map(toCard);


export function variationsOfCourse(page: CoursePage): CourseVariation[] {
  return page.chapters.flatMap((ch: CourseChapter) => ch.variations);
}
