# Dev-моки: Mock Service Worker (MSW)

Все dev-моки приложения — это **перехват `/api/v1/*` через MSW** в браузере.
API-модули (`src/api/*`) всегда делают реальный `fetch` (`request()`); в dev
запросы обрабатывает MSW, в проде они уходят на реальный бэк (proxy).

## Как включается

`VITE_USE_MOCKS=1` (см. `.env` / `.env.example`). В `src/main.tsx` до восстановления
сессии:

```ts
if (import.meta.env.VITE_USE_MOCKS === '1') {
  const { worker } = await import('./mocks/browser');
  await worker.start({ onUnhandledRequest: 'bypass' });
}
```

`src/mocks/browser.ts` — `setupWorker(...handlers)`; worker-скрипт —
`public/mockServiceWorker.js` (генерируется `pnpm dlx msw init public/`).

## Структура

| Папка/файл | Назначение |
|---|---|
| `mocks/handlers.ts` | реестр handlers (все домены) |
| `mocks/handlers/*.ts` | handlers по доменам: auth, light (progress/daily-plan/onboarding), session, review, challenge, billing, drills, puzzles, media, bots, studies |
| `mocks/state/*.ts` | «серверное» состояние в памяти: progress, sessions, review, plan (разданный день), challenge, billing, drills, puzzles, tracked-themes, bots |
| `mocks/data/positions.ts` | демо-позиции (SolutionTree), общие для сессий/ревью/плана; ветки PGN — `DEMO_POSITION_VARIATIONS` |
| `mocks/data/drills.ts` | демо-карточки дриллов по видам (INTUITION/QUIET/EVAL/GUESS) |
| `mocks/state/bots.ts` | каталог ботов площадки (`DEMO_BOTS`): имя, описание-вызов, Elo, `fen`, сторона — то, что заводит админка |
| `mocks/data/videos.ts` | демо-медиа: ролик (`demoVideo()`) и обложка (`demoCover()`) объектом `MediaUploadResponse`; dev-режиму нужен интернет, тестам — нет |
| `mocks/handlers/helpers.ts` | `jsonError`/`UNAUTHORIZED` |
| `mocks/uuid.ts` | `uuid()` (fallback для worker-окружения) |

## Как добавить эндпоинт

1. В `src/api/<x>.ts` — обычный `request<T>('/path', {method, token})`, без веток.
2. В `mocks/handlers/<x>.ts` — `http.get|post('/api/v1/path', …)`:
   - userId — из заголовка: `userIdFromBearer(request)` (`Bearer access.<userId>`);
   - данные/состояние — в `mocks/state/<x>.ts` (in-memory);
   - ошибки — `jsonError(status, detail)` (клиент читает `detail` + статус).
3. Добавить массив в `mocks/handlers.ts`.

Пример:

```ts
http.get('/api/v1/foo', ({ request }) => {
  const userId = userIdFromBearer(request);
  if (!userId) return UNAUTHORIZED();
  return HttpResponse.json(listFoo(userId));
});
```

## Правила и ограничения

- **Handlers не должны полагаться на страницу/`localStorage`/переменные
  модулей приложения** (auth-токен в памяти и т.п.) — userId только из
  заголовка. Состояние — в `mocks/state`, сбрасывается на полную перезагрузку
  (кроме того, что хранит сам клиент в своём localStorage, например
  refresh-токен и локальные флаги режимов).
- Сиды пользователей и тиры — в `handlers/auth.ts` (`SEED_USERS`,
  `setMockTier`/`effectiveMockTier` для billing).
- Пароли сидов: `password123` (как в FRONTEND.md).
- **2FA:** `mfa@chess.local` / `password123` отвечает `mfaRequired`; стендовый код —
  `123456`, `POST /auth/2fa/resend` доступен без задержки. Остальные сиды входят сразу.
- **Дриллы:** `handlers/drills.ts` + `state/drills.ts` повторяют правила контракта,
  которые стоит проверять клиентом: `GUESS` + `mode=storm` → 400, неизвестный вид/
  режим → 400, пустой пул карточек → 404, повтор сдачи шторма в тот же день → 409.
  Условия пула поддержаны целиком: `q`, `eco`, `opening`, `player`, `opponent`,
  `color`, `result` (чужое значение → 400) и `fen` (битый → 400). Позиция ищется как
  на сервере — по **всем** ходам партии и без счётчиков ходов (Zobrist не считает
  их), но полные партии в демо-пуле есть только у «Хода мастера»: у остальных видов
  `fen` ловит одну свою позицию.
  Оси рейтинга по видам живые: `POST /drills/{id}/attempts` двигает рейтинг
  (±12 за ответ по оценке 0..1) и считает партии, `GET /profile` их отдаёт —
  поэтому рейтинг в хабе и `/stats` меняется прямо в dev-сессии.
- **Пазлы:** `handlers/puzzles.ts` + `state/puzzles.ts` повторяют sticky-сессию
  контракта: без `complete` тот же угол отдаёт тот же пазл, повторный `complete`
  идемпотентен (`applied: false`), пул угла исчерпан → 404, неизвестный угол или
  `win` не булево → 400. Рейтинг пазлов отдаётся и в `next`/`complete`, и в
  `GET /profile` (`puzzleProfile` → вложенный `puzzles`), поэтому метрика в блоке
  и `/stats` живая без рефетча профиля. Два разреза, как в контракте:
  - **история по мотивам сеется** (`PUZZLE_SEED_TAGS`: мат в 1, вилка, мат по
    последней горизонтали, превращение, тихий ход, эндшпиль, Итальянская,
    Сицилианская) — иначе карточки витрины и шапка прогона всегда показывали бы
    «нет партий». Число партий сида (`PUZZLE_SEED_GAMES`) входит в общий счётчик
    профиля, а попытка двигает **строку своего мотива** (±12, партии +1);
  - `puzzleCatalog` отдаёт рейтинг и партии на токене, `complete` — `ratingKind`/
    `ratingTag`/`tagRating`/`tagRatingDelta` (для мата в 1 в сиде — 1470/74/21);
  - `next.puzzleRating` — рейтинг **пути** (фильтр → `endgame` → общий), а не
    трудность пазла: контракт описывает это как рейтинг игрока по пулу.
  Шаг ±12 вместо Glicko-2 — заглушка (`FEATURE.md`, «Известные долги»).
- **Боты площадки:** `handlers/bots.ts` + `state/bots.ts` отдают каталог как
  админка (`BotResponse`), без записи — CRUD живёт в админских ручках, которых
  клиент не зовёт. Стороны в сидах перевёрнуты (`side: 'BLACK'` у первых ботов),
  чтобы человек по умолчанию начинал белыми, а рейтинг задаёт силу бота.
- **Ветки PGN в демо — там, где их видно вживую.** `DEMO_POSITION_VARIATIONS`
  (`mocks/data/positions.ts`) добавляет саб-линию к PGN по **id** позиции (не по
  месту в списке): первая позиция — альтернатива, которая тоже мат, вторая —
  дельный, но не решающий ход. Обе входят и в план дня (`state/plan.ts` раздаёт
  по четыре карточки на каждую из пяти категорий — 20 задач на день, копируя
  демо-карточки с уникальными id), и в очередь пересмотра, поэтому политику
  «ход неплохой, но есть лучше» (`session/FEATURE.md`, правило 7а) видно и в
  задаче дня, и в пересмотре. Остальные позиции — без веток: так в демо остаются
  оба состояния списка ходов. Сторож — `mocks/data/positions.test.ts`.
- **Медиа моков — свои файлы** (`public/demo/`: `cover-canon.svg` — 1:1
  1200×1200 (доска квадратная), `cover-odd.svg` — 16:9, `clip.mp4` — 3 с, 640×360, записан из `canvas`
  в браузере). Чужой адрес в мок не годится: приложение адрес из контракта **не
  переписывает** (`lib/media-url.ts`), а документ изолирован (`COEP: require-corp`) —
  чужой хост без CORS браузер отменит, а публичная заглушка может ответить `404`.
  Поэтому в моках бывают только свои корневые пути: они работают и без сети. Держит
  `src/mocks/data/videos.test.ts` (адрес свой + файл существует + канон обложки в
  пропорции). Медиа стенда (`VITE_USE_MOCKS=0`) приходит со своего домена или с CORS.
- **Профиль и темы:** `handlers/auth.ts` собирает `GET /profile` одним билдером
  (`profileResponse`), а `PUT /profile/tracked-themes` (`state/tracked-themes.ts`)
  сохраняет выбор осей и возвращает **тот же** ответ — иначе клиент увидел бы
  разные числа на одном экране. Мотивы пазлов (`puzzles.tags`) — отдельная
  сущность от редакционных тем, они не пересекаются.
- Реальные эндпоинты за пределами `handlers.ts` при включённом MSW уходят
  на сервер (`bypass`) — не забывай добавить handler, если фича «мокается».

## Прод-сборка без worker

MSW — devDependency; `public/mockServiceWorker.js` нужен только dev.
Vite копирует `public/` в `dist/` целиком, а исключить отдельный файл нельзя —
поэтому в `vite.config.ts` добавлен плагин `exclude-msw-worker-from-build`
(хук `closeBundle`), который удаляет `dist/mockServiceWorker.js` после сборки.
Итог: в прод-артефакте MSW-файла нет.

Выключение моков = `VITE_USE_MOCKS=0` (worker не стартует, запросы идут на бэк).
