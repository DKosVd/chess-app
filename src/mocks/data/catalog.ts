import type {
  CourseCard,
  CourseChapter,
  CourseLineType,
  CoursePage,
  CourseVariation,
} from '@/api/catalog';
import type { MediaRef } from '@/api/media';
import { demoCover, DEMO_COVER_ODD_URL, demoVideo } from './videos';



const START_FEN = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';


function courseVariation(
  id: string,
  title: string,
  pgn: string,
  text: string,
  fen?: string,
  video: MediaRef | null = null,
  
  type: CourseLineType = 'repeat',
): CourseVariation {
  return {
    id,
    title,
    pgn,
    fen: fen ?? null,
    sideToMove: null,
    text,
    video,
    type,
  };
}


const COURSE_1111: CoursePage = {
  id: '11111111-1111-4111-8111-111111111111',
  title: 'Тактика: вилки и связки',
  description: 'MoveTrainer-курс. Каждая вариация — позиция, где ты играешь ключевой ход.',
  authorName: 'Strong Moves',
  kind: 'TACTICS',
  color: 'BOTH',
  language: 'ru',
  ratingMin: 800,
  ratingMax: 1600,
  
  cover: demoCover(),
  coverUrl: null,
  tags: ['tactics', 'fork', 'pin'],
  estimatedMinutes: 45,
  premium: false,
  priceCents: null,
  chapterCount: 2,
  variationCount: 5,
  progressPercent: 0,
  status: 'PUBLISHED',
  
  video: demoVideo(),
  chapters: [
    {
      id: '11111111-1111-4111-8111-111111111101',
      title: 'Вилки конём',
      description: 'Конь с шахом нападает сразу на две фигуры.',
      video: demoVideo(),
      cover: demoCover(),
      variations: [
        courseVariation(
          '11111111-1111-4111-8111-111111111111',
          'Конь на c7 — вилка на короля и ладью',
          '[FEN "r3k3/8/8/3N4/8/8/8/6K1 w - - 0 1"]\n\n1. Nc7+ {Вилка: ладья a8 не защищена — чёрные теряют её.}',
          'Конь прыгает на c7 с шахом: король e8 и ладья a8 под ударом.',
          'r3k3/8/8/3N4/8/8/8/6K1 w - - 0 1',
          
          demoVideo(),
        ),
        courseVariation(
          '11111111-1111-4111-8111-111111111112',
          
          'Вилка на короля и ферзя | 1. Nd6+ — ферзь f7 теряется',
          '[FEN "4k3/5q2/8/1N6/8/8/8/6K1 w - - 0 1"]\n\n1. Nd6+ {Шах королю — ферзь f7 остаётся без защиты и теряется.}',
          'Конь идёт на d6 с шахом — король e8 и ферзь f7 атакованы.',
          '4k3/5q2/8/1N6/8/8/8/6K1 w - - 0 1',
        ),
        
        courseVariation(
          '11111111-1111-4111-8111-111111111114',
          'Итальянская: центр и слон c4',
          '1. e4 e5 2. Nf3 Nc6 3. Bc4 {Классическая итальянская: слон смотрит на f7.}',
          'Открытый центр, слон на c4 давит на слабое поле f7.',
        ),
        courseVariation(
          '11111111-1111-4111-8111-111111111115',
          'Испанская: слон b5',
          '1. e4 e5 2. Nf3 Nc6 3. Bb5 {Испанская партия: давление на коня c6.}',
          'Слон на b5 связывает коня c6 с королём не напрямую — давит на центр.',
          undefined,
          
          null,
          'theoretic',
        ),
      ],
    },
    {
      id: '11111111-1111-4111-8111-111111111102',
      title: 'Связки',
      description: 'Слон связывает фигуру — она не может уйти.',
      cover: demoCover(),
      variations: [
        courseVariation(
          '11111111-1111-4111-8111-111111111113',
          'Связка коня слоном',
          '[FEN "r2qk3/5p2/5n2/8/8/8/8/2B1K3 w - - 0 1"]\n\n1. Bg5 {Конь f6 прикован к ферзю — чёрным непросто защитить узел.}',
          'Слон выходит на g5 и связывает коня f6 с ферзём d8.',
          'r2qk3/5p2/5n2/8/8/8/8/2B1K3 w - - 0 1',
        ),
      ],
    },
  ],
  progress: {
    courseId: '11111111-1111-4111-8111-111111111111',
    
    learned: 1,
    total: 5,
    due: 2,
    percent: 20,
    
    
    
    
    
    variations: [
      {
        variationId: '11111111-1111-4111-8111-111111111111',
        status: 'SCHEDULED',
        trainedCount: 2,
        lastTrainedAt: '2026-09-01T10:00:00.000Z',
        nextReviewAt: '2026-09-08T10:00:00.000Z',
        failures: 1,
        independentSolves: 2,
      },
      {
        variationId: '11111111-1111-4111-8111-111111111113',
        status: 'LEARNING',
        trainedCount: 1,
        lastTrainedAt: '2026-09-02T10:00:00.000Z',
        failures: 0,
        independentSolves: 1,
      },
    ],
  },
};


const COURSE_2222: CoursePage = {
  id: '22222222-2222-4222-8222-222222222222',
  title: 'Эндшпиль: король и пешка',
  description: 'Простейшие пешечные окончания: проводим пешку при поддержке короля.',
  authorName: 'Strong Moves',
  kind: 'ENDGAME',
  color: 'WHITE',
  language: 'ru',
  ratingMin: 800,
  ratingMax: 1400,
  
  coverUrl: '/api/v1/media/22222222-2222-4222-8222-222222222222',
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
      cover: demoCover(),
      variations: [
        courseVariation(
          '22222222-2222-4222-8222-222222222211',
          'Проводим пешку в ферзи',
          '[FEN "8/2KPk3/8/8/8/8/8/8 w - - 0 1"]\n\n1. d8=Q+ {Ферзь под защитой короля — чёрные не бьют.}',
          'Король на c7 поддерживает пешку — смело в ферзи.',
          '8/2KPk3/8/8/8/8/8/8 w - - 0 1',
        ),
        courseVariation(
          '22222222-2222-4222-8222-222222222212',
          'Последний рывок',
          '[FEN "1k6/3P4/4K3/8/8/8/8/8 w - - 0 1"]\n\n1. d8=Q+ {Ферзь с шахом — чёрный король в углу без защиты.}',
          'Пешке остался один шаг — превращайся.',
          '1k6/3P4/4K3/8/8/8/8/8 w - - 0 1',
        ),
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
  authorName: 'Strong Moves',
  kind: 'STRATEGY',
  color: 'WHITE',
  language: 'ru',
  ratingMin: 1000,
  ratingMax: 1700,
  
  coverUrl: DEMO_COVER_ODD_URL,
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
      cover: demoCover(),
      variations: [
        courseVariation(
          '33333333-3333-4333-8333-333333333311',
          'Центральный размен',
          '[FEN "4k3/3n4/8/4p3/3P4/8/8/4K3 w - - 0 1"]\n\n1. dxe5 {Пешка берёт в центре — соперник обязан ответить.} Nxe5 {Конь отыгрывает пешку — линия посчитана.}',
          'Бей на e5 — после ответного Nxe5 позиция ровная, но ты считал линию.',
          '4k3/3n4/8/4p3/3P4/8/8/4K3 w - - 0 1',
        ),
        courseVariation(
          '33333333-3333-4333-8333-333333333312',
          'Пешка против коня',
          '[FEN "4k3/8/5n2/3p4/4P3/5N2/8/4K3 w - - 0 1"]\n\n1. exd5 {Размен в центре открывает линии.} Nxd5 {Конь возвращает материал — позиция равная.}',
          'Пешка e4 бьёт на d5 — конь f6 отыгрывает.',
          '4k3/8/5n2/3p4/4P3/5N2/8/4K3 w - - 0 1',
        ),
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
  authorName: 'Strong Moves',
  kind: 'OPENING',
  color: 'WHITE',
  language: 'ru',
  ratingMin: 1200,
  ratingMax: 2000,
  cover: demoCover(),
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
      cover: demoCover(),
      variations: [
        courseVariation(
          '44444444-4444-4444-8444-444444444411',
          'Главная линия 4.c3 Nf6 5.d3',
          '1. e4 {Открываем слона и ферзя.} e5 2. Nf3 {Нападаем на e5.} Nc6 3. Bc4 {Слон целится в f7.} Bc5 4. c3 {Готовим d2-d4.} Nf6 5. d3 {Спокойная расстановка: пешка остаётся на d3.}',
          'После 3...Bc5 готовим d4 через c3.',
          START_FEN,
        ),
        courseVariation(
          '44444444-4444-4444-8444-444444444412',
          'Итальянская: защита двух коней',
          '1. e4 e5 2. Nf3 Nc6 3. Bc4 {Итальянский слон нацелен на f7.} Nf6 4. d3 {Надёжное развитие: держим пешечный центр.}',
          '3...Nf6 — боевая альтернатива Giuoco Piano.',
          START_FEN,
        ),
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
  authorName: 'Strong Moves',
  kind: 'MIXED',
  color: 'BLACK',
  language: 'ru',
  ratingMin: 1000,
  ratingMax: 1800,
  cover: demoCover(),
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
      cover: demoCover(),
      variations: [
        courseVariation(
          '55555555-5555-4555-8555-555555555511',
          'Русская партия (за чёрных)',
          '1. e4 {Белые занимают центр.} e5 {Отвечаем симметрично.} 2. Nf3 {Белые нападают на e5.} Nf6 {Русская партия: не защищаем, а контратакуем пешку e4.}',
          'Петров: сразу уравниваем — конь на f6 борется за центр.',
          START_FEN,
        ),
        courseVariation(
          '55555555-5555-4555-8555-555555555512',
          'Каро-Канн (за чёрных)',
          '1. e4 c6 {Подготавливаем d7-d5.} 2. d4 d5 {Бьёмся за центр с пешкой c6.}',
          'Каро-Канн: крепкая пешечная структура и надёжный король.',
          START_FEN,
        ),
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
