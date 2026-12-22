<div align="center">

# ♟️ Strong Moves

**Тренировочная шахматная платформа «в духе Aimchess»: ежедневный план, короткие
тренировки с движком в браузере, повторение по SRS, челлендж дня, курсы и разбор
партий.**

<p>
  <img src="https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black" alt="React 19" />
  <img src="https://img.shields.io/badge/Vite-6-646CFF?logo=vite&logoColor=white" alt="Vite 6" />
  <img src="https://img.shields.io/badge/TypeScript-strict-3178C6?logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white" alt="Tailwind CSS 4" />
  <img src="https://img.shields.io/badge/pnpm-11-F69220?logo=pnpm&logoColor=white" alt="pnpm 11" />
  <img src="https://img.shields.io/badge/Tests-Vitest-6E9F18?logo=vitest&logoColor=white" alt="Vitest" />
</p>

Русскоязычный SPA-клиент с тёмной, светлой и системной темой на CSS-токенах.
Работает офлайн-движком Stockfish WASM в браузере, а в dev-режиме — на моках MSW
по контракту `openapi.yaml`.

</div>

---

## ✨ Что это

Strong Moves — платформа для самостоятельной шахматной практики:

- **Персональный план дня** по рейтинговым категориям и бюджету времени.
- **Тренировки с мгновенной обратной связью**: дриллы Intuition / Quiet / Eval /
  Guess, «Ход мастера», пазлы, челлендж дня.
- **Повторение по системе интервалов** («Мои позиции»): очередь SRS, лестница
  `SCHEDULED → MASTERED`, фильтры и избранное.
- **Каталог**: курсы с главами и тренажёром линий, идеи, мастер-партии, обзор
  вариаций курса.
- **Инструменты**: анализ позиции с движком, оценка игры (разбор PGN), редактор
  доски, игровая площадка с боями против боссов.
- **Приватные студии**: PGN-разборы с деревом ходов, шарингом и участниками.
- **Прогресс и мотивация**: статистика, профиль, камни, магазин, задания дня,
  события-приключения.
- **Мягкий гейт по тарифам**: все разделы видны, но содержимое платных фич для
  FREE не показывается и не запрашивается.

## 🖼 Скриншоты всех страниц

51 экран, снятый на dev-моках (персона `lite@chess.local`, 1440×900). Нажми на
раздел, чтобы развернуть, и на скриншот — чтобы открыть его в полном размере.
Все файлы лежат в [`docs/screenshots/`](docs/screenshots/).

<details>
<summary><b>🔐 Вход, регистрация и документы</b> — 5 экранов</summary>

| Вход (`/login`) | Регистрация (`/register`) |
|---|---|
| [![Вход](docs/screenshots/01-login.png)](docs/screenshots/01-login.png) | [![Регистрация](docs/screenshots/02-register.png)](docs/screenshots/02-register.png) |

| Восстановление пароля (`/forgot-password`) | Новый пароль (`/reset-password?token=…`) |
|---|---|
| [![Восстановление пароля](docs/screenshots/03-forgot-password.png)](docs/screenshots/03-forgot-password.png) | [![Новый пароль](docs/screenshots/04-reset-password.png)](docs/screenshots/04-reset-password.png) |

| Политика конфиденциальности (`/legal/privacy`) |
|---|
| [![Политика конфиденциальности](docs/screenshots/05-legal-privacy.png)](docs/screenshots/05-legal-privacy.png) |

</details>

<details>
<summary><b>🏠 Главная, задания и онбординг</b> — 4 экрана</summary>

| Главная (`/`) | Онбординг FREE (`/onboarding/free`) |
|---|---|
| [![Главная](docs/screenshots/06-home.png)](docs/screenshots/06-home.png) | [![Онбординг](docs/screenshots/51-onboarding-free.png)](docs/screenshots/51-onboarding-free.png) |

| Задания дня (`/training-room/task`) | Задача плана (`/training-room/task/:positionId`) |
|---|---|
| [![Задания дня](docs/screenshots/18-tasks.png)](docs/screenshots/18-tasks.png) | [![Задача плана](docs/screenshots/19-plan-task.png)](docs/screenshots/19-plan-task.png) |

</details>

<details>
<summary><b>🏰 События</b> — 3 экрана</summary>

| Список событий (`/events`) | Страница события (`/events/:eventId`) |
|---|---|
| [![События](docs/screenshots/07-events.png)](docs/screenshots/07-events.png) | [![Страница события](docs/screenshots/08-event.png)](docs/screenshots/08-event.png) |

| Уровень события (`/events/:eventId/levels/:levelId`) |
|---|
| [![Уровень события](docs/screenshots/09-event-level.png)](docs/screenshots/09-event-level.png) |

</details>

<details>
<summary><b>🎯 Тренинг-рум: дриллы, ход мастера, пазлы, челлендж</b> — 8 экранов</summary>

| Тренировка (`/training-room` → дриллы) | Дриллы (`/training-room/drills`) |
|---|---|
| [![Тренировка](docs/screenshots/10-training-room.png)](docs/screenshots/10-training-room.png) | [![Дриллы](docs/screenshots/11-training-drills.png)](docs/screenshots/11-training-drills.png) |

| Прогон дрилла (`/drills/:kind/run`) | Ход мастера (`/training-room/master-moves`) |
|---|---|
| [![Прогон дрилла](docs/screenshots/12-drill-run.png)](docs/screenshots/12-drill-run.png) | [![Ход мастера](docs/screenshots/13-master-moves.png)](docs/screenshots/13-master-moves.png) |

| Пазлы (`/training-room/puzzles`) | Прогон пазлов (`/puzzles/:angle`) |
|---|---|
| [![Пазлы](docs/screenshots/14-training-puzzles.png)](docs/screenshots/14-training-puzzles.png) | [![Прогон пазлов](docs/screenshots/15-puzzles-run.png)](docs/screenshots/15-puzzles-run.png) |

| Каталог тем и дебютов (`/training-room/puzzles/catalog`) | Челлендж дня (`/training-room/challenge`) |
|---|---|
| [![Каталог пазлов](docs/screenshots/16-puzzles-catalog.png)](docs/screenshots/16-puzzles-catalog.png) | [![Челлендж дня](docs/screenshots/17-challenge.png)](docs/screenshots/17-challenge.png) |

</details>

<details>
<summary><b>🛠 Инструменты: анализ, оценка игры, редактор, площадка</b> — 6 экранов</summary>

| Анализ позиции (`/analysis`) | Оценка игры — список (`/game-review`) |
|---|---|
| [![Анализ](docs/screenshots/20-analysis.png)](docs/screenshots/20-analysis.png) | [![Оценка игры](docs/screenshots/21-game-review.png)](docs/screenshots/21-game-review.png) |

| Оценка игры — разбор (`/game-review/analysis`) | Редактор доски (`/editor`) |
|---|---|
| [![Разбор партии](docs/screenshots/22-game-review-analysis.png)](docs/screenshots/22-game-review-analysis.png) | [![Редактор](docs/screenshots/23-editor.png)](docs/screenshots/23-editor.png) |

| Игровая площадка (`/playground`) | Бой с боссом (`/playground/:bossId`) |
|---|---|
| [![Игровая площадка](docs/screenshots/24-playground.png)](docs/screenshots/24-playground.png) | [![Бой с боссом](docs/screenshots/25-playground-boss.png)](docs/screenshots/25-playground-boss.png) |

</details>

<details>
<summary><b>📚 Каталог: курсы, идеи, мастер-партии</b> — 9 экранов</summary>

| Курсы (`/catalog`) | Идеи (`/catalog?tab=ideas`) |
|---|---|
| [![Курсы](docs/screenshots/26-catalog-courses.png)](docs/screenshots/26-catalog-courses.png) | [![Идеи](docs/screenshots/27-catalog-ideas.png)](docs/screenshots/27-catalog-ideas.png) |

| Мастер-партии (`/catalog?tab=games`) | Страница курса (`/catalog/courses/:id`) |
|---|---|
| [![Мастер-партии](docs/screenshots/28-catalog-games.png)](docs/screenshots/28-catalog-games.png) | [![Курс](docs/screenshots/29-course.png)](docs/screenshots/29-course.png) |

| Глава курса (`/catalog/courses/:id/chapters/:chapterId`) | Вариации курса (`/catalog/courses/:id/explorer`) |
|---|---|
| [![Глава курса](docs/screenshots/30-course-chapter.png)](docs/screenshots/30-course-chapter.png) | [![Вариации курса](docs/screenshots/31-course-explorer.png)](docs/screenshots/31-course-explorer.png) |

| Повторение курса (`/catalog/courses/:id/review`) | Идея (`/catalog/ideas/:id`) |
|---|---|
| [![Повторение курса](docs/screenshots/32-course-review.png)](docs/screenshots/32-course-review.png) | [![Идея](docs/screenshots/33-catalog-idea.png)](docs/screenshots/33-catalog-idea.png) |

| Мастер-партия (`/catalog/games/:id`) |
|---|
| [![Мастер-партия](docs/screenshots/34-catalog-game.png)](docs/screenshots/34-catalog-game.png) |

</details>

<details>
<summary><b>📓 Приватные студии</b> — 5 экранов</summary>

| Студии (`/studies`) | Новая студия (`/studies/new`) |
|---|---|
| [![Студии](docs/screenshots/35-studies.png)](docs/screenshots/35-studies.png) | [![Новая студия](docs/screenshots/36-study-new.png)](docs/screenshots/36-study-new.png) |

| Студия (`/studies/:id`) | Редактирование (`/studies/:id/edit`) |
|---|---|
| [![Студия](docs/screenshots/37-study.png)](docs/screenshots/37-study.png) | [![Редактирование студии](docs/screenshots/38-study-edit.png)](docs/screenshots/38-study-edit.png) |

| Вступление по ссылке (`/s/:token`) |
|---|
| [![Вступление в студию](docs/screenshots/39-study-join.png)](docs/screenshots/39-study-join.png) |

</details>

<details>
<summary><b>🔁 Мои позиции (интервальное повторение)</b> — 3 экрана</summary>

| Мои позиции (`/review`) | Прогон повторения (`/review/progress?session=…`) |
|---|---|
| [![Мои позиции](docs/screenshots/40-review.png)](docs/screenshots/40-review.png) | [![Прогон повторения](docs/screenshots/41-review-progress.png)](docs/screenshots/41-review-progress.png) |

| Решение позиции (`/review/:positionId`) |
|---|
| [![Решение позиции](docs/screenshots/42-review-position.png)](docs/screenshots/42-review-position.png) |

</details>

<details>
<summary><b>👤 Профиль, статистика, магазин, тарифы, обратная связь</b> — 5 экранов</summary>

| Статистика (`/stats`) | Профиль (`/profile`) |
|---|---|
| [![Статистика](docs/screenshots/43-stats.png)](docs/screenshots/43-stats.png) | [![Профиль](docs/screenshots/44-profile.png)](docs/screenshots/44-profile.png) |

| Магазин (`/shop`) | Тарифы (`/billing`) |
|---|---|
| [![Магазин](docs/screenshots/45-shop.png)](docs/screenshots/45-shop.png) | [![Тарифы](docs/screenshots/46-billing.png)](docs/screenshots/46-billing.png) |

| Обратная связь (`/feedback`) |
|---|
| [![Обратная связь](docs/screenshots/48-feedback.png)](docs/screenshots/48-feedback.png) |

</details>

<details>
<summary><b>⚙️ Настройки и страницы ошибок</b> — 3 экрана</summary>

| Настройки (`/settings`) | Ошибка 403 (`/403`) |
|---|---|
| [![Настройки](docs/screenshots/47-settings.png)](docs/screenshots/47-settings.png) | [![403](docs/screenshots/49-forbidden.png)](docs/screenshots/49-forbidden.png) |

| Ошибка 404 (любой неизвестный адрес) |
|---|
| [![404](docs/screenshots/50-not-found.png)](docs/screenshots/50-not-found.png) |

</details>

## 🎯 Возможности

### Аккаунт и доступ

- Регистрация, вход, восстановление и смена пароля по одноразовой ссылке, 2FA.
- Онбординг FREE-аккаунта — калибровка под игрока.
- Роутинг и права — таблица в `src/app-routes.tsx`: сессия → готовность профиля →
  страница. Публичные документы (`/legal/*`) доступны и гостю.
- **Мягкий гейт**: все пункты меню видны и не помечены замком, но для FREE
  платный контент закрыт плашкой «это в тарифе LITE»; запросы к закрытым данным
  не уходят.

### Тренировки и повторение

- **Дриллы** `INTUITION`, `QUIET`, `EVAL`, `GUESS` — единая доска, оценка хода
  движком, подсказки, журнал попыток.
- **Ход мастера** — угадай ход в партии мастера.
- **Пазлы** — углы `mix` и `endgame`, рейтинг, каталог всех тем и дебютов.
- **Челлендж дня** — лимит времени и ошибок, разбор сыгранных пазлов, лидерборд.
- **Мои позиции** — SRS-очередь, фильтры, избранное, прогон пакетной сессии.

### Каталог и студии

- **Курсы**: фильтры, главы, тренажёр линий с деревом ходов, повторение курса,
  обзор вариаций (explorer).
- **Идеи** и **мастер-партии** — просмотр с доской и переходом в разбор.
- **Приватные студии** — PGN-дерево, редактирование, шаринг по токен-ссылке,
  участники и роли.
- Для FREE: курсы без флага `premium`, первые 3 идеи и 5 мастер-партий.

### Инструменты

- **Анализ позиции** — FEN/PGN, движок Stockfish WASM, оценка, серия ходов,
  share-ссылка (`lz-string`).
- **Оценка игры** — список разборов, импорт PGN, прогон движком, метки качества.
- **Редактор доски** — расстановка позиции без партии, ссылка `?fen=`.
- **Игровая площадка** — лестница из 9 боссов, бой с ботом и движком.

### Прогресс, события и мотивация

- Главная: стрик, рейтинг, карта категорий дня, задача дня, задания с наградами.
- События-приключения: активные, будущие и завершённые, уровни с доской и
  наградами.
- Статистика, профиль, камни, магазин, тарифы, обратная связь.
- Настройки устройства: тема, палитра и набор фигур, размер доски, координаты,
  подсветки, нотация, звук, cookie.

## 👥 Пользователи и тарифы

| Тир | Как получают | Что доступно |
|---|---|---|
| `FREE` | регистрация + онбординг | дриллы, пазлы, разбор, оценка игры, редактор, площадка, каталог с лимитами; платные фичи — плашка LITE |
| `LITE` | подписка (пока тестовая: `POST /billing/trial` → `POST /billing/confirm-lite`) | daily plan, «Мои позиции», челлендж, весь каталог |
| `PRO` | пока недоступен | в коде идентичен `LITE` |

Карта прав — `src/features/access/constants.ts` (`ACCESS`, `LIMITS`, `useAccess`,
`canAccess`, `limitOf`, `isPremiumVisible`). Сравнения `tier ===` вне
`features/access` запрещены.

## 🧱 Стек и архитектура

| Слой | Технологии |
|---|---|
| UI | React 19, TypeScript strict, Vite 6, Tailwind CSS v4, shadcn/ui (Radix), `@phosphor-icons/react` |
| Роутинг | `wouter`; `src/routes.ts` — пути, `src/app-routes.tsx` — маршруты/права/меню |
| Серверное состояние | `@tanstack/react-query` v5: `queryOptions` и ключи в `api/queries.ts` |
| Локальное состояние | `zustand` (auth и настройки устройства), без серверных фактов в `localStorage` |
| Шахматы | `chess.js`, `react-chessboard`, модуль доски `src/features/board/`, Stockfish WASM |
| Формы | `react-hook-form` + валидация в кастомных хуках |
| Медиа | нативный `<video>`, собственный плеер и прокси `/video` |
| Моки | MSW: перехват `/api/v1/*` при `VITE_USE_MOCKS=1`, in-memory состояние |
| Качество | `oxlint` + `oxfmt`, Vitest + Testing Library, покрытие критичных ядер |

```
src/
  api/                 # тонкий слой запросов (по ресурсам)
  features/<feature>/  # фича:
    api/               # запросы и queries.ts (queryOptions + ключи)
    hooks/             # use-*.ts и сторы фичи
    components/        # компоненты (тонкие: Header/Footer + Body)
    utils/             # вспомогательные функции фичи
    tests/             # тесты
    constants.ts       # константы фичи
    FEATURE.md         # зачем, правила, тесты

  mocks/               # MSW: handlers + in-memory state + сид-данные
  pages/               # страницы-маршруты (тонкие: Header + Body)
  components/          # app-shell, route-loading, error-boundary, ui (shadcn)
  ui/strings.json      # все UI-строки (RU; правки в PR без кода)
  ui/strings.ts        # реэкспорт STR (готовность к i18n)
  routes.ts            # единый источник маршрутов
  constants.ts         # общие константы
```

- Вся доска и режимы решения — единый модуль `src/features/board/`
  (`board-engine.md`); поверхности с доской — `chrome: 'board'`, всё кроме доски
  справа от неё.
- Логика — в кастомных хуках, компоненты тонкие; состояние живёт в самом глубоком
  `Body`, статика — в `Header/Footer`.
- Все строки интерфейса — в `src/ui/strings.json` (реэкспорт `STR`), в разметке
  нет русских литералов.
- Правовые документы — `src/ui/legal.json`, реквизиты оператора в публичном
  репозитории заменены плейсхолдерами.

## ✅ Что готово

- Все страницы и маршруты из скриншотов выше, включая 403/404, гостевой и
  приватный layout, мягкий гейт, документы и согласия.
- Единая доска: клик-ход и drag-and-drop, переворот, звук, история ходов,
  перемотка, стрелки, подсветки, два набора фигур, палитры и размеры.
- Движок Stockfish WASM: анализ, оценка ходов, «движок после», матчи с ботами.
- Моки MSW на весь контракт `openapi.yaml`, сиды и тестовые персоны.
- 176 тест-файлов (unit + integration на jsdom + RTL + MSW) и полный гейт
  `pnpm run check`.
- CI/CD: `CI` на PR, `Pipeline` на push в `main` (`check → release → deploy`).

### Ограничения

- Реальный бэкенд не развёрнут: dev и приёмка работают на MSW-моках.
- Реального биллинга и цен нет: активация LITE тестовая, `PRO` = `LITE`.
- Админка (`/admin`) — вне MVP, PWA-интеграция удалена.

## 🚀 Быстрый старт

Требуется **Node >= 24** (`.nvmrc`) и **pnpm 11** (`packageManager` в
`package.json`).

```bash
pnpm install
pnpm run dev       # http://localhost:5173, по умолчанию на моках
pnpm run test      # vitest: unit + integration
pnpm run check     # lint + format + типы + тесты с покрытием + сборка + audit
```

### Демо-аккаунты

Пароль у всех — `password123`:

| Email | Тир | Зачем |
|---|---|---|
| `lite@chess.local` | LITE | основной игрок: план, повторение, челлендж, курсы |
| `free@chess.local` | FREE | лимиты каталога и плашки LITE |
| `pro-student@chess.local` | PRO | премиум-курсы без ограничений |
| `editor@chess.local` | PRO (ADMIN + CONTENT_EDITOR) | админка (вне MVP) |
| `mfa@chess.local` | — | проверка 2FA, код `123456` |

### Переменные окружения

Локальный `.env` (gitignored), шаблон — `.env.example`.

| Переменная | По умолчанию | Назначение |
|---|---|---|
| `VITE_USE_MOCKS` | `1` в `.env.example` | `1` — MSW перехватывает `/api/v1/*`; `0`/пусто — реальный бэк через proxy |
| `VITE_API_PROXY_TARGET` | `http://localhost:8080` | target vite-proxy для `/api`; адрес стенда — только в локальном `.env` |
| `VITE_MOCK_USER` | `lite@chess.local` | персона для dev-моков |

### Скрипты

```bash
pnpm run dev           # dev-сервер (моки по умолчанию)
pnpm run build         # typecheck (tsc -b) + сборка (vite build)
pnpm run preview       # предпросмотр прод-сборки
pnpm run test          # тесты (vitest run)
pnpm run test:coverage # тесты с покрытием (пороги по критичным ядрам)
pnpm run typecheck     # tsc -b --noEmit
pnpm run lint          # oxlint
pnpm run lint:fix      # oxlint --fix
pnpm run format        # oxfmt
pnpm run format:check  # oxfmt --check
pnpm run check:fast    # lint + format:check + typecheck (гейт перед коммитом)
pnpm run check         # check:fast + тесты с покрытием + сборка + audit
```

**Pre-commit:** husky запускает `pnpm run check:fast` перед каждым коммитом.

### Моки и реальный бэк

- **Dev-моки:** `VITE_USE_MOCKS=1` → `src/mocks/browser.ts` поднимает MSW и
  перехватывает `/api/v1/*`. Состояние — in-memory в `src/mocks/state/*`, сиды —
  в `src/mocks/data/*`.
- **Реальный бэк:** `VITE_USE_MOCKS=0` и proxy `/api` → `VITE_API_PROXY_TARGET`
  (CORS на бэке нет — ходим только через vite proxy).
- **Прод:** worker моков в сборку не попадает — vite-плагин удаляет
  `dist/mockServiceWorker.js` после `closeBundle`.

### Деплой

1. `pnpm install --frozen-lockfile && pnpm run check`.
2. На прод `VITE_USE_MOCKS` не включать; задеплоить `dist/` (SPA fallback на
   `index.html`).
3. Нужны заголовки COOP/COEP (`Cross-Origin-Opener-Policy: same-origin`,
   `Cross-Origin-Embedder-Policy: require-corp`), `application/wasm` и gzip для
   `.wasm`, длинный кеш для хешированных ассетов. Готовый пример —
   `deploy/nginx.conf.example`; подробности — `DEPLOY.md`.

## 🧪 Тесты и CI/CD

- `pnpm run check` — полный гейт: lint + format + типы + тесты с покрытием ядер +
  сборка + `pnpm audit`.
- Тесты лежат рядом с кодом: `src/features/<feature>/tests/`, суффиксы
  `*.test.ts` (node/чистая логика) и `*.test.tsx` / `*.integration.test.tsx`
  (jsdom + RTL + MSW). Канон — `TESTING.md`.
- GitHub Actions:
  - `CI` (`.github/workflows/ci.yml`) — гейт на pull request.
  - `Pipeline` (`.github/workflows/pipeline.yml`) — на push в `main`:
    `check → release (сборка + архив + GitHub Release) → deploy (rsync на сервер)`;
    красный этап останавливает следующие.

## 📚 Документация

| Документ | Содержание |
|---|---|
| `PRODUCT.md` | канон продукта: платформа, стек, пользователи, позиционирование, фазы и приёмка |
| `COLORS.md` | цвета интерфейса: роли, значения тёмной и светлой тем, градиенты |
| `DESIGN.md` | дизайн-система и правила поверхностей |
| `BRANDBOOK.md` | бренд: логотип, типографика, тон |
| `openapi.yaml` | контракт API |
| `src/mocks/msw.md` | как работают dev-моки (MSW) |
| `board-engine.md` | единый модуль доски и правила поверхностей с доской |
| `DRILLS.md` | режимы дриллов и оценка ходов |
| `TESTING.md` | канон тестов |
| `DEPLOY.md` | хостинг, заголовки, безопасность, релизный цикл |
| `success.md` | что доступно какому тиру и что даёт подписка |
| `AGENTS.md` | правила разработки и использования AI-скиллов |
| `skills-lock.json` | зафиксированные AI-скиллы: источник и хеш |

### AI-скиллы

`AGENTS.md` описывает правила разработки и где какой скилл применяется;
`skills-lock.json` фиксирует использованные скиллы (источник, путь и хеш). Сами
файлы скиллов живут локально в `.agents/` и в репозиторий не входят.
