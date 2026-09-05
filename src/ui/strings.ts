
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
  },

  training: {
    title: 'Тренинг-рум',
    stubText: 'Сессионный плеер на SolutionTree появится на следующем шаге Фазы 1.',
  },

  onboarding: {
    title: 'Онбординг',
    stubText:
      'Экран «калибровки» (рейтинг, бюджет времени, цель) появится на следующем шаге Фазы 1.',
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
