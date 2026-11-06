import type {
  EventAccess,
  EventLevelType,
  EventReward,
  EventRewardType,
  EventStatus,
} from '@/api/events';


export interface EventRecord {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  description: string;
  status: EventStatus;
  startsAt: string;
  endsAt: string;
  durationDays: number;
  dailyLimit: number;
  access: EventAccess;
  backgroundUrl: string;
  rewards: EventReward[];
  levels: EventLevelSeed[];
}

export interface EventLevelSeed {
  id: string;
  index: number;
  title: string;
  type: EventLevelType;
  access: EventAccess;
}

export interface EventProgressSeed {
  completed: number;
  completedToday: number;
  startedAt: string;
  completedAt: string | null;
}


export const EVENT_BOTS = [
  {
    id: 'event-guard-ruins',
    name: 'Страж руин',
    avatarUrl: '/demo/events/lost-city.svg',
    rating: 1200,
    engine: { skill: 4, depth: 8, movetimeMs: 300 },
  },
  {
    id: 'event-guard-ice',
    name: 'Ледяной часовой',
    avatarUrl: '/demo/events/ice-fortress.svg',
    rating: 1450,
    engine: { skill: 8, depth: 12, movetimeMs: 600 },
  },
  {
    id: 'event-guard-desert',
    name: 'Хранитель архива',
    avatarUrl: '/demo/events/desert-archive.svg',
    rating: 1600,
    engine: { skill: 12, depth: 14, movetimeMs: 800 },
  },
  {
    id: 'event-guard-summer',
    name: 'Летний воевода',
    avatarUrl: '/demo/events/summer-quest.svg',
    rating: 1750,
    engine: { skill: 16, depth: 16, movetimeMs: 1000 },
  },
] as const;

const THIRTY_TITLES = [
  'Вход в руины',
  'Первый страж',
  'Ловушка на мосту',
  'Тени в коридоре',
  'Забытый алтарь',
  'Развилка',
  'Мост через пропасть',
  'Каменный зал',
  'Печать двери',
  'Сломанная лестница',
  'Кладовая',
  'Зал зеркал',
  'Погоня',
  'Последний свет',
  'Башня часов',
  'Колодец',
  'Сад камней',
  'Ловушка с шипами',
  'Королевский путь',
  'Ворота',
  'Стража у огня',
  'Тайный ход',
  'Подземное озеро',
  'Тронный зал',
  'Пепел',
  'Молчаливый рыцарь',
  'Последняя печать',
  'Сердце города',
  'Выход',
  'Рассвет',
];

function reward(
  id: string,
  requiredLevels: number,
  type: EventRewardType,
  title: string,
  description: string,
  isMain = false,
): EventReward {
  const preview =
    type === 'BOARD_THEME'
      ? '/demo/events/reward-board.svg'
      : type === 'BADGE' || type === 'TITLE'
        ? '/demo/events/reward-badge.svg'
        : '/demo/events/reward-pieces.svg';
  return {
    id,
    requiredLevels,
    isMain,
    type,
    title,
    description,
    previewUrl: preview,
    state: 'LOCKED',
    grantedAt: null,
    payload: type === 'BOARD_THEME' ? { themeId: id } : { pieceSetId: id },
  };
}

function levels(eventId: string, total: number, botEvery = 0): EventLevelSeed[] {
  return Array.from({ length: total }, (_, index) => {
    const number = index + 1;
    const type: EventLevelType = botEvery > 0 && number % botEvery === 0 ? 'BOT' : 'TASK';
    return {
      id: `${eventId}-level-${number}`,
      index: number,
      title: THIRTY_TITLES[index] ?? `Уровень ${number}`,
      type,
      access: { tier: 'FREE' },
    };
  });
}

export const EVENT_RECORDS: EventRecord[] = [
  {
    id: 'lost-city',
    slug: 'lost-city',
    title: 'Затерянный город',
    subtitle: 'Проведи отряд через руины',
    description:
      'Тридцать испытаний: тактика, ловушки и стражи-боты на пути. Каждый день — новая порция, а в конце — набор фигур «Руины».',
    status: 'ACTIVE',
    startsAt: '2026-11-01T00:00:00Z',
    endsAt: '2026-11-10T23:59:59Z',
    durationDays: 10,
    dailyLimit: 3,
    access: { tier: 'FREE', note: 'Доступно всем' },
    backgroundUrl: '/demo/events/lost-city.svg',
    rewards: [
      reward(
        'lost-city-main',
        30,
        'PIECE_SET',
        'Набор «Руины»',
        'Фигуры из камня затерянного города',
        true,
      ),
      reward('lost-city-28', 28, 'BOARD_THEME', 'Доска «Затерянный город»', 'Дошли почти до конца'),
    ],
    levels: levels('lost-city', 30, 4),
  },
  {
    id: 'ice-fortress',
    slug: 'ice-fortress',
    title: 'Ледяная крепость',
    subtitle: 'Холодный расчёт и партии с ботами',
    description:
      'Двенадцать уровней среди льда: задачи на расчёт и партии с сильными стражами. Награда — значок и ледяная доска.',
    status: 'ACTIVE',
    startsAt: '2026-11-03T00:00:00Z',
    endsAt: '2026-11-15T23:59:59Z',
    durationDays: 6,
    dailyLimit: 2,
    access: { tier: 'LITE', note: 'В тарифе LITE' },
    backgroundUrl: '/demo/events/ice-fortress.svg',
    rewards: [
      reward('ice-main', 12, 'BADGE', 'Значок «Ледяная крепость»', 'За все уровни', true),
      reward('ice-9', 9, 'BOARD_THEME', 'Доска «Лёд»', 'За девять уровней'),
    ],
    levels: levels('ice-fortress', 12, 3),
  },
  {
    id: 'desert-archive',
    slug: 'desert-archive',
    title: 'Архив пустыни',
    subtitle: 'Скоро: двадцать задач на эндшпиль',
    description:
      'Новое событие начнётся 18 ноября. Двадцать позиций на эндшпиль и награда за упорство.',
    status: 'UPCOMING',
    startsAt: '2026-11-18T00:00:00Z',
    endsAt: '2026-11-28T23:59:59Z',
    durationDays: 10,
    dailyLimit: 2,
    access: { tier: 'FREE', note: 'Доступно всем' },
    backgroundUrl: '/demo/events/desert-archive.svg',
    rewards: [
      reward('desert-main', 20, 'PIECE_SET', 'Набор «Песок»', 'За все уровни', true),
      reward('desert-18', 18, 'BADGE', 'Значок «Архивист»', 'За восемнадцать уровней'),
    ],
    levels: levels('desert-archive', 20),
  },
  {
    id: 'summer-quest',
    slug: 'summer-quest',
    title: 'Летний поход',
    subtitle: 'Двадцать четыре уровня позади',
    description:
      'Событие закончилось, но прогресс и награды остались в истории. Уровни можно посмотреть, играть — нельзя.',
    status: 'FINISHED',
    startsAt: '2026-10-01T00:00:00Z',
    endsAt: '2026-10-12T23:59:59Z',
    durationDays: 12,
    dailyLimit: 2,
    access: { tier: 'FREE', note: 'Доступно всем' },
    backgroundUrl: '/demo/events/summer-quest.svg',
    rewards: [
      reward('summer-main', 24, 'BADGE', 'Значок «Летний поход»', 'За все уровни', true),
      reward('summer-20', 20, 'BOARD_THEME', 'Доска «Лето»', 'За двадцать уровней'),
    ],
    levels: levels('summer-quest', 24),
  },
];


export const EVENT_PROGRESS_SEEDS: Record<string, EventProgressSeed> = {
  'lost-city': {
    completed: 7,
    completedToday: 2,
    startedAt: '2026-11-01T10:12:00Z',
    completedAt: null,
  },
  'ice-fortress': {
    completed: 2,
    completedToday: 2,
    startedAt: '2026-11-03T18:00:00Z',
    completedAt: null,
  },
  'summer-quest': {
    completed: 24,
    completedToday: 2,
    startedAt: '2026-10-01T09:00:00Z',
    completedAt: null,
  },
};
