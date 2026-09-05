
export const STR = {
  appName: 'Chess Training Platform',
  appNameShort: 'Chess Training',
  tagline: 'Персональные ежедневные шахматные тренировки',

  nav: {
    home: 'Главная',
    trainingRoom: 'Тренинг-рум',
    dailyPlan: 'План на день',
    login: 'Войти',
    register: 'Регистрация',
    logout: 'Выйти',
    mainAria: 'Основная навигация',
  },

  shell: {
    mark: 'Марка продукта',
    footer: 'Тренируйся короткими сессиями — рейтинг растёт от регулярности.',
    userAria: 'Пользователь',
  },

  home: {
    kicker: 'Ежедневная тренировка',
    title: 'Твоя доска ждёт хода',
    lead: 'Короткие тренировки по твоему бюджету времени с мгновенной обратной связью движка.',
    stubTitle: 'Главная по тиру — скоро',
    stubText:
      'Здесь появится главная FREE (быстрый тренинг + прогресс и стрик) и LITE (план на день). Следующий шаг Фазы 1.',
    evalNote: 'Мир «Eval»: токены заведены, следующий шаг — данные и экраны.',
    onboardingPinTitle: 'Настроить профиль',
    onboardingPinText:
      'Расскажи о рейтинге и бюджете времени — и тренировки будут собраны под тебя.',
    onboardingPinCta: 'Пройти настройку',
  },

  training: {
    title: 'Тренинг-рум',
    stubText: 'Сессионный плеер на SolutionTree появится на следующем шаге Фазы 1.',
  },

  onboarding: {
    kicker: 'Настройка профиля',
    title: 'Калибровка под тебя',
    lead: 'Минута — и тренировки будут собраны под твой уровень и бюджет времени.',
    skip: 'Пропустить — заполнить позже',
    ratingTitle: 'Рейтинг',
    ratingHint: 'От него зависит стартовая группа и сложность плана.',
    ratingLabel: 'Твой рейтинг',
    ratingPlaceholder: 'Например, 1500',
    noRating: 'Не знаю / нет рейтинга',
    sourceLabel: 'Откуда рейтинг',
    sourceOptions: {
      self: 'Самооценка',
      chesscom: 'chess.com',
      lichess: 'Lichess',
    },
    budgetTitle: 'Сколько готов(а) тренироваться в день',
    budgetOptions: {
      M20_30: '20–30 мин',
      M30_45: '30–45 мин',
      M45_60: '45–60 мин',
      M60_90: '60–90 мин',
      M90_PLUS: '90+ мин',
    },
    goalTitle: 'Главная цель',
    goalPresets: {
      rating: 'Поднять рейтинг',
      shape: 'Вернуться в форму',
      tournament: 'Подготовка к турниру',
      maintain: 'Держать форму',
    },
    goalCustom: 'Свой вариант',
    goalCustomPlaceholder: 'Опиши свою цель…',
    targetLabel: 'Целевой рейтинг (необязательно)',
    nicksTitle: 'Ники (необязательно)',
    chessComNickLabel: 'chess.com',
    lichessNickLabel: 'Lichess',
    submit: 'Собрать план',
    errorRatingRequired: 'Укажи рейтинг или отметь «не знаю».',
    errorRatingRange: 'Рейтинг — число от 400 до 3000.',
    errorSource: 'Выбери источник рейтинга.',
    errorBudget: 'Выбери бюджет времени.',
    errorGoal: 'Выбери цель или напиши свою.',
    doneTitle: 'Готово',
    doneText: 'Профиль сохранён. План соберём под тебя.',
  },

  auth: {
    loginTitle: 'Вход',
    registerTitle: 'Регистрация',
    emailLabel: 'Email',
    passwordLabel: 'Пароль',
    displayNameLabel: 'Имя (необязательно)',
    loginSubmit: 'Войти',
    registerSubmit: 'Создать аккаунт',
    registerHint: 'Начните с бесплатного аккаунта — план соберём после короткого онбординга.',
    loginHint:
      'Демо-доступы: lite@chess.local, free@chess.local · пароль password123',
    toLogin: 'Уже есть аккаунт? Войти',
    toRegister: 'Нет аккаунта? Зарегистрироваться',
    errorInvalidCredentials: 'Неверный email или пароль.',
    errorEmailTaken: 'Этот email уже зарегистрирован.',
    errorGeneric: 'Не удалось выполнить запрос. Попробуйте ещё раз.',
    errorEmailFormat: 'Введите корректный email.',
    errorPasswordLength: 'Пароль — минимум 8 символов.',
    errorRequired: 'Заполните поле.',
    accountAria: 'Профиль',
    tierAria: 'Тариф',
  },

  notFound: {
    title: '404',
    text: 'Такой страницы нет.',
    backHome: 'На главную',
  },

  common: {
    backHome: 'На главную',
    loading: 'Загрузка…',
  },
} as const;
