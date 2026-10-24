# Тестирование (канон процесса)

Как мы проверяем продукт: пропорции уровней, что обязательно покрывается, где
живут тесты, как они пишутся и что считается «готово». Кейсы здесь **не**
перечисляются (устареют) — они в самих тестах и в `FEATURE.md` фич.

Канон продукта — `PRODUCT.md`, контракт API — `FRONTEND.md`, правила процесса —
`AGENTS.md`.

## Пропорции (пирамида-трофей)

```
static        tsc strict + oxlint + oxfmt          ← уже есть, первый рубеж
unit          vitest, node, только критичные ядра  ← мало
integration   vitest, jsdom + RTL + MSW            ← основная масса
e2e           нет (и не планируем в MVP)           ← вместо них ручной прогон в браузере
```

**Как выбрать уровень.** Если ошибку видно глазами в браузере за 10 секунд —
это интеграционный тест. Если нет (порог, граница, формат, арифметика) — юнит.

**Почему так.** Клиент играет сам, вся игровая логика у нас на клиенте: цена
ошибки в правилах (рейтинг, качество хода, разбор партии) выше цены ошибки в
разметке. Юниты закрывают именно правила, а поведение пользователя проверяется
целым экраном — так же, как человек его видит.

**Срез 2026-10-19 (решение пользователя: «много тестов, оставить только самые
важные, бизнесовые»).** Набор сокращён вдвое: 98 файлов / ~1200 тестов вместо
267 / 2543. Удалены тесты, которые проверяли **вёрстку, а не правила**: примитивы
UI (`components/ui/*.test.*`), оформление строк и списков, CSS-переменные,
мелкие форматтеры (`plural`, `format-date`, `today-iso`), сиды моков и
дублирующие интеграционные прогоны. Осталось то, что отвечает за продукт: правила
игры и материалов (`pgn`, `move-tree`, `attacks`, `solution`), вердикты, разбор
партии, план дня, движок, доступ по тирам, покупка, вход, курсы, тренировки,
офлайн и контракт. Перечень ядер (`COVERED_CORES`) сокращён до бизнес-модулей —
вёрстка и обвязка ядрами не считаются вовсе. Правило на будущее: **тест пишем на
правило и на экран целиком, а не на разметку** — что видно глазами за 10 секунд
(класс, отступ, порядок тегов), тестом не закрываем.

## Что обязательно покрывать (критичные ядра)

Юнит-тест обязателен для модуля, который: преобразует формат (FEN/PGN/UCI/SAN/
оценки), содержит пороги и границы, считает арифметику рейтинга или парсит
недоверенный вход.

**Перечень ядер живёт в коде:** `COVERED_CORES` в `vitest.config.ts` (он же —
`coverage.include`) и есть список модулей с порогом **100 % по ветвям и строкам
на файл**; дублировать его в доке не нужно — `pnpm run test:coverage` сам
показывает, что под порогом. Новое ядро появляется там только вместе с тестами и
сразу на 100 %. Остальной код (обвязка страниц и поверхностей, хуки-склейка,
примитивы UI) под порог не берём — по нему претензий нет.

**Корпуса — часть `pnpm run test`.** Раньше проверки ядер жили отдельными Node-скриптами
(`scripts/validate-*.ts` + `npm run validate:*`) со своим мини-фреймворком
(`check(label, condition)`) и запускались вручную; теперь они переехали в
юнит-тесты рядом с ядрами (`pgn.test.ts`, `move-tree.test.ts`, `share-link.test.ts`,
`move-quality.test.ts`, `uci.test.ts`, `src/mocks/data/catalog.test.ts` для сидов) —
один запуск, один отчёт, те же правила.

Границы, недостижимые по конструкции (например, лестница качества закрыта полосой
`Infinity`, а `chess.move()` не возвращает `null`), **переписываем так, чтобы ветки
не было** — а не глушим `v8 ignore`: в `move-quality.ts` ступень ищется подсчётом
полос, в `pgn.ts` снята проверка на `null`-ход, а в сборщиках пути используется
`appendMoveStrict` (исключение на ошибку вызывающего вместо ветки «а вдруг не
добавилось»).

Страховки, которые нужны типам (`Map.get` отдаёт `undefined`), не удаляем, а
**покрываем на битых данных**: у чистых ядер тест может собрать дерево с «дыркой»
(узла нет в карте, ссылка на призрака, узел без родителя) и проверить, что обход
отвечает, а не падает (`move-tree.test.ts` → «битая карта узлов»).

## Где лежат тесты и как называются

| Суффикс файла | Проект | Что там |
|---|---|---|
| `*.test.ts` | `unit` (node) | чистая логика: ядра и другие функции без DOM |
| `*.test.tsx` | `dom` (jsdom) | компонент/мелкая поверхность |
| `*.integration.test.ts(x)` | `dom` (jsdom) | сквозной флоу через `<App/>` |

- Тесты фичи — в подпапке **`features/<x>/tests/`**
  (`src/features/challenge/tests/challenge-run.integration.test.tsx`); вне фич
  (`src/lib/*`, `src/mocks/**`, `src/components/ui/*`) — **рядом с кодом**
  (`src/lib/move-tree.test.ts`, `src/components/ui/loader.test.tsx`), не в `__tests__`.
- Тестовая инфраструктура — `src/test/` (алиас `@/test/...`): `setup-tests.ts`,
  `render-app.tsx`, `personas.ts`.
- **Ожидание проверяется как поведение, а не как форма.** Формы ожидания выведены
  из продукта (`PRODUCT.md`, Фаза 7): тест держит `Loader`/`LoadingArea`
  (`src/components/ui/loader.test.tsx`) — статус словами, `aria-busy`, спиннер
  скрыт от скринридера, — а страницы проверяют, что при ожидании видно это самое
  ожидание и **одно** (например, `features/auth/tests/guards.integration.test.tsx`).
  Сверки деревьев блоков (`page-shape`) в проекте больше нет.
- Имена файлов — через тире (правило `AGENTS.md`).
- Прод-бандл этих файлов не касается: их никто не импортирует, а моки в прод не
  попадают вовсе.

## Как писать тест

**Формула.** Имя `describe` — бизнес-область и правило, имя `it` — наблюдаемый
результат: `describe('Челлендж: три ошибки')` → `it('завершает прогон и открывает разбор')`.

**AAA.** Внутри — три блока: Arrange (данные и вход), Act (действие
пользователя), Assert (что увидел). Разделяем пустой строкой и комментариями
`// Arrange` / `// Act` / `// Assert`; один тест — одно поведение; `if`/циклов в
теле нет (данные готовит фабрика или фикстура).

**Ссылка на канон.** В шапке файла — продуктовая цель одной строкой и ссылка на
описание фичи (`src/features/<x>/FEATURE.md`), у интеграционных — ещё и на
раздел канона (`FRONTEND.md §N`).

**Утверждаем то, что видит пользователь**: роль и доступное имя, текст, состояние
элемента. Не проверяем внутреннее состояние компонентов, пропсы и вызовы чужих
хуков; `renderHook` по умолчанию не используем — логика живёт в чистых модулях.

**Строки.** Берутся из `src/ui/strings.json` через `STR`
(`getByRole('button', { name: STR.review.start })`), чтобы правка копирайта не
ломала тесты. Хардкодим только текст, за который продукт отвечает головой (CTA
тарифов, финиш челленджа, «нет ходов без потерь») — иначе тест не заметит, что
надпись потерялась.

## Границы системы (что подменяем)

| Поверхность | Правило |
|---|---|
| Доска | Ходим **кликами** по клеткам (`[data-square]`); фигура видна по `data-piece`. Drag не покрываем — он требует настоящих координат указателя (ручной прогон в браузере). Сделанный ход доска показывает **не сразу**: `react-chessboard` анимирует его, поэтому после клик-хода позицию проверяем через `playMoveAndWait` (`src/test/board.ts`), а не синхронно. В jsdom нет раскладки, поэтому `setup-tests.ts` отдаёт всем элементам фиксированный `getBoundingClientRect` — без него `react-chessboard` падает на анимации хода («Square width not found»). Продовый код геометрию не читает (проверено поиском). |
| Движок (stockfish) | `vi.mock('@/features/engine/utils/engine-client')` с детерминированными ответами. Проверяем ответ, отсутствие и падение движка. Реальную арифметику оценок проверяют юниты ядер, а не поддельный воркер. |
| Данные | Сиды из `src/mocks/data/*` — один источник со стендом. FEN/UCI/PGN пишем строкой (в этом и смысл теста). Свои фикстуры — только для того, чего в моках нет (500, пустой пул). **Демо-медиа — свои файлы** (`public/demo/`): в моках бывает только корневой путь своего домена, потому что адрес из контракта уходит в разметку как есть, а чужой хост без CORS под `COEP` не загрузится; сторож — `src/mocks/data/videos.test.ts` (адрес свой, файл есть, пропорция и контейнер настоящие) |
| Видео | Мок не нужен: плеер — нативный `<video>` (jsdom рисует его как обычный элемент), а у вставки хостинга в тестах проверяются атрибуты `iframe`. У файла смотрим атрибуты (`src`, `controls`, `playsinline`, `preload`) и поведение на `error` (`fireEvent.error`), у вставки — её атрибуты и отсутствие ожидания (событий у `iframe` не бывает); ссылки всех плееров на странице даёт `videoSrcs()` из `src/test/video.ts` |
| Обложка | Тоже настоящий `<img>`: проверяем `src` и то, что отказ загрузки (`fireEvent.error`) убирает картинку — в списке курсов на её месте остаётся полоса-вставка, в шапке курса блока нет вовсе. Адрес берём **из разметки** (все `img` страницы), а не из сида: так видно и путь метаданных (когда за адресом ходят на сервер), и то, что сам путь в `src` не подставляется. Полосы считаем по `[data-cover]`: сколько их — столько карточек получило место под обложку |
| Моки (MSW) | Поведение хендлеров не тестируем: стенд дублировать продуктом — путь к ложной уверенности. Тестируем контракт данных (легальность ходов в сидах, уникальность id, формы ответов). |
| Ответ API — JSON | Не-JSON тело (SPA-оболочка, страница прокси, HTML-заглушка) — **отказ**, а не данные: иначе код 200 с оболочкой «проходит» как профиль и игрок входит без сессии (провал 2026-10-16). Сторожа: `src/lib/api.test.ts` (оболочка с 200 и битый JSON), `src/api/auth.test.ts` (`/me` без пользователя — не сессия). По той же причине правило прокси dev-сервера под тестом: `src/dev-server-config.test.ts` — потеря ключа `proxy` уводит `/api/v1/*` в оболочку. |
| Контракт (`openapi.yaml`) | Страж `src/contract.test.ts`: пути **читаются из кода клиента** (`request<…>('/path…')` во всех `src/api/*`) и сверяются с секцией `paths`, плюс поля, которые клиент читает (`weakSpotDay`, `ratingChange`, `timeControl`, `learned`…). Список путей руками в тест не пишем — он стал бы второй правдой и устарел бы первым. |
| Время | `vi.useFakeTimers()` только там, где таймер — часть бизнес-правила (лимит челленджа, авто-переход спринта, сторожевой таймер движка). Константы времени **не подменяем** — прокручиваем реальные значения. |

## Изоляция между тестами

**Ожидания и таймауты.** Асинхронный UI в jsdom-тестах ждём до 5 с
(`configure({ asyncUtilTimeout: 5000 })` в `src/test/setup-tests.ts`), сам
dom-тест живёт до 15 с (`testTimeout` для проекта `dom` в `vitest.config.ts`).
Это не «на всякий случай»: страницы — ленивые чанки, а под инструментацией
покрытия импорт и разбор чанка идут заметно медленнее, и дефолтные 1000/5000 мс
давали флак в `test:coverage` (те же тесты без покрытия зелёные). Ждать столько
же, сколько живёт тест, честнее, чем красный гейт из-за загрузки чанка.

`src/test/setup-tests.ts` (проект `dom`) делает это до/после каждого теста:
`cleanup()` RTL, `server.resetHandlers()`, `resetMockState()` (мок-«сервер»),
`localStorage.clear()` (настройки разбора, флаг челленджа), сброс сторов
`auth`/`profile`/`subscription`/`onboarding`. Каждый тест получает свой `QueryClient` с
`retry: false`. Незнакомый сетевой запрос — ошибка (`onUnhandledRequest: 'error'`):
дыра в моках должна падать сразу, а не проходить тихо.

## Вход в приложение (персоны)

```ts
await renderApp(ROUTES.review);              // LITE (по умолчанию)
await renderApp(ROUTES.catalog, { as: 'free' });  // FREE — видимость по тиру
await renderApp(ROUTES.review, { as: null });     // гость
```

`renderApp` ставит пользователя на стенде (`setActiveMockUser`) и прогоняет
настоящий `bootstrapAuth` (`GET /me` + `GET /profile` через MSW) — сторы
заполняет продовый код, гварды, тиры и lazy-страницы работают как в браузере.
Персонажи берутся из сидов моков (`src/test/personas.ts` → `mocks/data/users`),
поэтому тир и id не могут разъехаться со стендом. Логин через интерфейс — только
в тестах самой авторизации.

## Команды и гейты

| Команда | Что делает |
|---|---|
| `pnpm run test` | один прогон всех проектов |
| `pnpm run test:watch` | локальная разработка тестов |
| `pnpm run test:coverage` | покрытие (порог — по критичным ядрам) |
| `pnpm run check:fast` | lint + format + типы (без тестов: это быстрый гейт) |
| `pnpm run check` | `check:fast` + тесты с покрытием (пороги по ядрам) + сборка + audit |

husky на коммит запускает `check:fast` — тесты туда не входят (иначе мелкие
коммиты встают на десятки секунд).

## Описание фичи и Definition of Done

У покрытой фичи есть `src/features/<x>/FEATURE.md`: зачем, кому, что видит
пользователь, правила, ссылки на данные, **раздел «Тесты»** (правило → файл(ы)
теста) и, если есть что сказать, «Что не входит» и «Известные долги». Правила,
уже описанные в каноне, не копируются — на них даётся ссылка.

Фича/фикс **не закрыты**, пока: затронутое правило не покрыто тестом, а
`FEATURE.md` покрытой фичи не создан или не обновлён (см. `AGENTS.md`).

## Указатель: фича → описание → тесты

| Фича | Описание | Тесты |
|---|---|---|
| Каркас тестов | — | `src/test/harness.integration.test.tsx` |
| Челлендж | `src/features/challenge/FEATURE.md` | `challenge-run.integration.test.tsx` |
| Ревью | `src/features/review/FEATURE.md` | `review-flow.integration.test.tsx` |
| Дриллы | `src/features/drills/FEATURE.md` | `eval.test.ts`, `eval-label.test.ts`, `guess-rating.test.ts`, `guess-verdict.test.ts`, `verdict.test.ts`, `guess-side.test.ts` (ядра и правила) + `drills-run.integration.test.tsx`, `drills-guess.integration.test.tsx` |
| Пазлы (хаб и прогон) | `src/features/puzzles/FEATURE.md` | `puzzles.integration.test.tsx` |
| Доска | `board-engine.md` | `chess-utils.test.ts`, `move-targets.test.ts`, `use-board-input.test.tsx`, `use-chess-game.test.tsx`, `promotion-picker.test.tsx`, `solution.test.ts` (ядро приёма ответа) |
| Каталог и курсы | `src/features/catalog/FEATURE.md` | `catalog-gates.integration.test.tsx`, `course-chapters.integration.test.tsx`, `course-explorer.integration.test.tsx`, `course-review.integration.test.tsx`, `move-trainer.integration.test.tsx` + ядра `course-line.test.ts`, `tree-line.test.ts` и хуки тренажёра |
| Тариф и статус | `src/features/billing/FEATURE.md` | `billing-flow.integration.test.tsx`, `plan-comparison.test.ts`, `subscription-store.test.ts` |
| Настройки доски | `src/features/board-prefs/FEATURE.md` | `board-prefs.integration.test.tsx`, `piece-sets.test.tsx` |
| Онбординг | `src/features/onboarding/FEATURE.md` | `onboarding-form.integration.test.tsx`, `onboarding-pin.integration.test.tsx` |
| Ядра форматов и математики | — | `src/lib/pgn.test.ts`, `move-tree.test.ts`, `move-quality.test.ts`, `attacks.test.ts`, `board-setup.test.ts`, `position-check.test.ts`, `share-link.test.ts`, `api.test.ts` |
| Авторизация и сессия | `src/features/auth/FEATURE.md` | `auth-surface`, `login`, `register`, `guards`, `session` (`.integration.test.tsx`) + ядро `auth-store` |
| Доступ по тирам | `src/features/access/FEATURE.md` | `access.test.ts`, `access-matrix.test.ts`, `use-access.test.tsx`, `access-discipline.test.ts` + `access-nav.integration.test.tsx` |
| Сессия тренировки | `src/features/session/FEATURE.md` | `session-solve.integration.test.tsx`, `position-solver.test.tsx`, `use-played-history.test.tsx`, `position-no-line.integration.test.tsx` |
| План на день и тема дня | `src/features/plan/FEATURE.md` | `plan-counts.test.ts`, `plan-complete.test.ts`, `task-outcome.test.ts` (ядра) + `theme-page.integration.test.tsx` |
| Статистика | `src/features/stats/FEATURE.md` | `stats-page.integration.test.tsx` |
| Профиль | `src/features/profile/FEATURE.md` | `profile-store.test.ts` (ядро), `delete-account.integration.test.tsx`, `constants.test.ts` |
| Игровая площадка | `src/features/playground/FEATURE.md` | `playground-fight.integration.test.tsx` |
| Разбор партии | `src/features/game-review/FEATURE.md` | `classification.test.ts`, `tactics.test.ts`, `accuracy.test.ts`, `review-game.test.ts` (ядра) + `pages/game-review-analysis.integration.test.tsx` |
| Движок | `src/features/engine/FEATURE.md` | `policy.test.ts`, `uci.test.ts` (ядра), `use-engine-analysis.test.tsx` |
| Анализ позиции | `src/features/analysis/FEATURE.md` | `analysis-play.integration.test.tsx`, `analysis-nav.integration.test.tsx` |
| Главная, редактор, PWA | `PRODUCT.md` | `pages/home-page.integration.test.tsx`, `pages/editor.integration.test.tsx`, `pwa/manifest.test.ts`, `pwa/sw-config.test.ts`, `pwa/offline-notice.test.tsx` |
| Контракт и дев-сервер | `openapi.yaml`, `DEPLOY.md` | `contract.test.ts`, `deploy-config.test.ts`, `dev-server-config.test.ts` |

Остальные фичи добавляются в таблицу по мере описания и покрытия (формат
итерации: описание → юниты ядер → интеграционные тесты → дописать «Тесты» и
указатель). Пустая колонка «Тесты» здесь честнее молчаливого пробела: видно, что
описание есть, а покрытия ещё нет.

## Долги канона

- Авто-проверка «у покрытой фичи есть `FEATURE.md`» — после того, как появятся
  минимум три описания (иначе скрипт требует файл ради файла).
- Браузерный режим (drag на доске, реальный воркер движка) — если вернутся баги,
  которые кликами не ловятся.
- Новые критичные ядра добавляем в `coverage.include` только вместе с тестами и
  сразу на 100 % — сейчас закрыты все ядра из списка выше.
- `features/board/utils/chess-utils.ts` — 100 % строк и функций, но 97 % ветвей: одна
  защитная ветвь внутри `playOn` в jsdom не воспроизводится (chess.js там же
  бросает, что и ловится). В порог 100 % файл поэтому не включён — тесты хелперов
  лежат рядом (`chess-utils.test.ts`), а режимы гоняют их через доску.

## От чего отказались

- **`@spec-box/sync` для визуального обзора требований** — инструмент выгружает
  YAML-описания требований во **внешнюю базу** (нужен развёрнутый сервер,
  `.tms.json`, второй формат описания рядом с `FEATURE.md`) и умеет сопоставлять
  автотесты только из отчётов storybook/jest/testplane/playwright — Vitest в
  список не входит. Если обзор понадобится, ближайшая замена без сервера —
  `@vitest/ui` (дерево и прогон тестов) плюс HTML-отчёт покрытия.
