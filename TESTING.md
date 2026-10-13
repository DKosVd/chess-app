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

## Что обязательно покрыто (критичные ядра)

Юнит-тест обязателен для модуля, который: преобразует формат (FEN/PGN/UCI/SAN/
оценки), содержит пороги и границы, считает арифметику рейтинга или парсит
недоверенный вход. Список (он же — `coverage.include` в `vitest.config.ts`):

| Ядро | Что проверяем |
|---|---|
| `lib/pgn.ts` | парсинг/печать PGN с вариациями (RAV), отброс нелегальных веток |
| `lib/move-tree.ts` | дерево ходов: нумерация от стартового FEN, повышение/удаление ветки, обратно в PGN |
| `lib/share-link.ts` | границы сжатия ссылки, мусор → `null`, защита от «бомбы» |
| `lib/move-quality.ts` | общая лестница качества и выбор полосы по любому набору границ (алгоритм — здесь, шкала «Оценки игры» — у своей фичи) |
| `lib/eval-score.ts` | оценка по паре позиций, качество хода из неё |
| `lib/format-eval.ts` | вывод cp/мата (знак, округление, `+#`) |
| `lib/format-date.ts` | издательская дата: день и название месяца, разбор без сдвига по часовому поясу, мусор как есть |
| `lib/plural.ts` | форма слова по числу: единица, полоса 2–4, 0 и 5–20, запретная полоса 11–14, хвосты десятков и знак |
| `lib/api.ts` | `ApiError`, 204, не-JSON, сеть (status 0) |
| `lib/media-url.ts` | адрес из сети: годен `http(s)` и корневой путь своего домена, отбрасываются идентификатор, `javascript:`/`data:`, протокол-относительный `//хост` и строка сверх границы длины (`MEDIA_URL_MAX_CHARS`) |
| `features/drills/utils/eval.ts` | категории EVAL, кадр «глазами белых», разбор ввода |
| `features/drills/utils/eval-label.ts` | подписи/зеркало категорий для хода чёрных |
| `features/drills/utils/guess-rating.ts` | потеря, ACPL, рейтинг, «ходы без потерь» |
| `features/drills/utils/guess-verdict.ts` | вердикт и тон по величине потери |
| `features/board/utils/board-marks.ts` | рисование правой кнопкой: роль по модификатору, повторный клик снимает метку, слои колец одной клетки складываются, пустой слой — общая ссылка (иначе ломается мемо доски) |
| `features/board/utils/board-size.ts` | размер доски (ручка у угла): шкала px и её границы, мусор из localStorage → размер раскладки, значение вне шкалы — по границе, запись держит шкалу |
| `features/board/utils/solution.ts` | решение из линии контракта: PGN (главная линия + саб-линии как альтернативы) и дамп Lichess (`fen` + UCI, первый полуход — вводный), рокировка в двух записях, мусор → `null` |
| `features/board-prefs/utils/appearance.ts` | внешний вид доски: словарь палитр/акцентов/теней, пресеты собраны только из существующих вариантов, заливки ролей с прозрачностью слоя (одно правило для доски и свотчей настроек), шкала размера фигур (границы 80–130, шаг 2, перевод старых `s`/`m`/`l`, мусор → «как в пресете»), CSS-переменные для слоёв доски, вид по умолчанию — тема приложения |
| `features/catalog/utils/course-line.ts` | линия курса из `pgn` вариации: старт (тег `[FEN]` → присланный `fen` → начало), сторона ученика по цвету курса, «ключевые» — все ходы своей стороны, материал хода (комментарии, значок, оценка NAG, разметка) для чтения пройденной линии, пустая/битая/слишком длинная (`CATALOG_PGN_MAX_CHARS`) линия → `null` |
| `features/catalog/utils/tree-line.ts` | линия просмотра каталога (идея, партия) из `pgn`: ходы обеих сторон — узлы дерева (не решение), саб-линии — боковые ветки, старт из тега/поля `fen`, пустой/битый/длинный дамп → `null` |
| `features/catalog/utils/cover-source.ts` | источник обложки: объект `cover` важнее строки `coverUrl`, но при негодном адресе объекта строка читается дальше; путь метаданных (`/api/v1/media/{id}`) превращается в запрос за адресом, кривой id в нём — не обложка, пустота и мусор → обложки нет |
| `features/analysis/constants.ts` | deep-link разбора: приоритет `?pgn=` над `?fen=`, откат мусора к стартовой позиции |
| `features/analysis/utils/analysis-settings.ts` | настройки движка: localStorage — недоверенный вход, мусор → значения по умолчанию |
| `features/analysis/utils/eval-cache.ts` | ключ кэша по FEN **и политике поиска**, лимит записей, только `complete` |
| `features/auth/hooks/auth-store.ts` | сессия: `bootstrapAuth` (401 → гость), выход срабатывает при сбое сервера, профиль — отдельный источник |
| `features/stats/utils/stats-utils.ts` | локальные даты статистики: понедельник недели, короткая дата |
| `features/stats/utils/weekly-metrics.ts` | доли недельных попыток: «решено верно» (сам + с ошибкой + с подсказкой) и «решено самостоятельно» (`independent`), потолок 100 % и пол 0 % при спорящих счётчиках, пустая неделя без деления на ноль |
| `features/review/utils/review-badge.ts` | бейдж строки ревью: статус SRS как он пришёл (`READY`/`SCHEDULED`/`MASTERED`), `null` → «вне лестницы» |
| `features/stats/utils/chart-geometry.ts` | геометрия линии рейтинга: масштаб с запасом без деления на ноль, подписи оси — реальные min/mid/max, шаг по X, поиск ближайшей точки с зажимом по краям |
| `features/stats/components/rating-chart.tsx` | график рейтинга: точки из истории (без рейтинга — пропуск), линия только от двух точек, точка отвечает на наведение и стрелки плашкой «день, рейтинг, шаг» |
| `lib/rating-delta.ts` | знак и запись шага рейтинга: рост `good`, падение `miss`, ноль и «шага нет» — тихий тон, знак минус — типографский |
| `features/engine/hooks/use-engine-analysis.ts` | анализ по смене FEN: статусы (idle/loading/ready/unsupported/error) и отмена прежнего поиска |
| `features/profile/hooks/profile-store.ts` | снимок профиля: зеркала подтверждённых сервером изменений (тир, настройки, вложенный `puzzles`, оси), без профиля — no-op |
| `features/profile/constants.ts` | выбор отслеживаемых тем: включение/выключение, порядок сида, предел 12 (сверх — отказ), чужой id отброшен |
| `features/theme/utils/theme-mode.ts` | тема: выбор пользователя плюс системная настройка → применённая тема, мусор в хранилище → «как в системе» |
| `features/video/utils/video-source.ts` | источник видео из контракта: объект `video` важнее старой строки `videoUrl`/`videoId` (адрес объекта негоден — строку читаем дальше), кадр по хостингу (`s3` — файл, `yandex_cloud_video` — iframe, незнакомый — файл), пропускаются `http(s)` и корневой путь своего домена, отбрасываются идентификатор, `javascript:`/`data:`, протокол-относительный адрес, строка сверх границы длины и мусор в сроке ссылки |
| `features/video/hooks/use-media-refresh.ts` | обновление протухшей ссылки: срок впереди — запрос к моменту истечения, срок вышел — сразу, отказ плеера — один раз на адрес, без срока и без способа перечитать владельца — молчание |
| `features/shell/utils/sidebar-mode.ts` | раскрытость меню: умолчание продукта по классу поверхности, мусор в хранилище → умолчание |
| `features/plan/utils/budget-label.ts` | бюджет времени: код контракта → человеческая строка, незнакомый код как есть |
| `features/session/utils/position-meta.ts` | подпись позиции: тема и подтема из пришедших полей, пробельное поле значением не считается, показывать нечего — подписи нет |
| `features/puzzles/utils/puzzle-ratings.ts` | рейтинг категории из разбивки профиля: поиск строки по виду и тегу, откат к поиску по тегу, «нет строки или партий» → `null` (одно правило на карточку, шапку и витрину), имя категории по локалям, представление «общий + категория», изменение рейтинга (`ratingChangeOf`: «было» из шага, нулевой шаг → `null`) и тон шага по знаку (`ratingDeltaSign`) |
| `features/engine/utils/uci.ts` | парсер строк UCI, схлопывание многострочного ввода |
| `features/engine/utils/policy.ts` | политика поиска: ключ кэша (глубина/время, MultiPV, Hash), единые судейские и GUESS-политики, политика анализатора из настроек |
| `features/engine/utils/engine-build.ts` | реестр сборок и выбор: авто по изоляции, оверрайд из ссылки, деградация multi → single, шкала и дефолт потоков |
| `features/engine/utils/engine-choice.ts` | выбор движка из хранилища: только известные сети (lite/full), мусор → дефолт, версионированный ключ |

Порог: **100 % по ветвям и строкам на файл** внутри этого списка. Остальной код
(`*.tsx`, хуки-обвязки) в покрытие не входит — по нему претензий нет. В
`coverage.include` попадают только ядра, у которых уже есть тесты и они доведены
до 100 %: остальные перечислены в `vitest.config.ts` как ещё не покрытые (иначе
отчёт был бы красным из-за ненаписанных тестов, а не из-за регрессии).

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
| Данные | Сиды из `src/mocks/data/*` — один источник со стендом. FEN/UCI/PGN пишем строкой (в этом и смысл теста). Свои фикстуры — только для того, чего в моках нет (500, пустой пул). |
| Видео | Мок не нужен: плеер — нативный `<video>` (jsdom рисует его как обычный элемент), а мок-подмену библиотеки убрали вместе с ней (`video.md`). Проверяем атрибуты (`src`, `controls`, `playsinline`, `preload`) и поведение на событии `error` (`fireEvent.error`); ссылки всех плееров на странице даёт `videoSrcs()` из `src/test/video.ts` |
| Обложка | Тоже настоящий `<img>`: проверяем `src` и то, что отказ загрузки (`fireEvent.error`) убирает картинку — в списке курсов на её месте остаётся полоса-вставка, в шапке курса блока нет вовсе. Адрес берём **из разметки** (все `img` страницы), а не из сида: так видно и путь метаданных (когда за адресом ходят на сервер), и то, что сам путь в `src` не подставляется. Полосы считаем по `[data-cover]`: сколько их — столько карточек получило место под обложку |
| Моки (MSW) | Поведение хендлеров не тестируем: стенд дублировать продуктом — путь к ложной уверенности. Тестируем контракт данных (легальность ходов в сидах, уникальность id, формы ответов). |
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
| Дриллы | `src/features/drills/FEATURE.md` | `eval.test.ts`, `eval-label.test.ts`, `guess-rating.test.ts`, `guess-verdict.test.ts` (ядра), `drills-run.integration.test.tsx`, `drills-guess.integration.test.tsx`, `drills-guess-unsupported.integration.test.tsx` |
| Пазлы (хаб и прогон) | `src/features/puzzles/FEATURE.md` | `constants.test.ts` (ядра: углы, адрес прогона, дельта) + `puzzles.integration.test.tsx`, сиды — `src/mocks/state/puzzles.test.ts` |
| Доска | `board-engine.md` | `interactive-board.test.tsx` (координаты, круги правой кнопкой), `board-marks.test.ts` (ядро) |
| Каталог | `src/features/catalog/FEATURE.md` | `catalog-gates.integration.test.tsx`, `catalog-ideas.integration.test.tsx`, `catalog-pagination.integration.test.tsx`, `course-chapters.integration.test.tsx`, `move-trainer.integration.test.tsx`, `course-progress.integration.test.tsx`, ядро — `course-line.test.ts`, сиды — `src/mocks/data/catalog.test.ts` |
| Тариф и статус | `src/features/billing/FEATURE.md` | `billing-flow.integration.test.tsx`, `subscription-store.test.ts` |
| Настройки доски | `src/features/board-prefs/FEATURE.md` | `board-prefs.integration.test.tsx` |
| Онбординг (подсказка на главной) | `src/features/onboarding/FEATURE.md` | `onboarding-pin.integration.test.tsx` |
| Ядра форматов и математики | — | `src/lib/pgn.test.ts`, `src/lib/move-tree.test.ts`, `src/lib/share-link.test.ts`, `src/lib/move-quality.test.ts`, `src/lib/format-eval.test.ts`, `src/lib/api.test.ts`, `src/features/engine/tests/uci.test.ts`, `src/features/analysis/tests/eval-cache.test.ts` |
| Авторизация и сессия | `src/features/auth/FEATURE.md` | `auth-store.ts` (ядро) + `login.integration.test.tsx`, `register.integration.test.tsx`, `guards.integration.test.tsx`, `session.integration.test.tsx` |
| Доступ по тирам | `src/features/access/FEATURE.md` | `access.test.ts`, `access-matrix.test.ts`, `use-access.test.tsx`, `access-discipline.test.ts` + `access-nav.integration.test.tsx` |
| Сессия тренировки | `src/features/session/FEATURE.md` | `session-solve.integration.test.tsx`, `position-solver.test.tsx` |
| План на день и тема дня | `src/features/plan/FEATURE.md` | `use-theme-tasks.test.ts` (ядро) + `theme-page.integration.test.tsx` |
| Статистика | `src/features/stats/FEATURE.md` | `stats-utils.test.ts`, `weekly-metrics.test.ts`, `chart-geometry.test.ts`, `rating-chart.test.tsx` (ядра) + `stats-page.integration.test.tsx` |
| Онбординг FREE | `src/features/onboarding/FEATURE.md` | `onboarding-form.integration.test.tsx`, `onboarding-status.test.ts`, `onboarding-pin.integration.test.tsx` |
| Профиль сессии | `src/features/profile/FEATURE.md` | `profile-store.test.ts` (ядро) |
| Доска (общий модуль) | `board-engine.md` | `chess-utils.test.ts`, `use-chess-game.test.tsx`, `use-board-input.test.tsx`, `use-board-marks.test.tsx`, `promotion-picker.test.tsx`, `board-props.integration.test.tsx` + режимы поверх: `session-solve.integration.test.tsx`, `drills-run.integration.test.tsx`, `review-flow.integration.test.tsx`, `challenge-run.integration.test.tsx`, `move-trainer.integration.test.tsx` |
| Движок (подписи и анализ) | `src/features/engine/FEATURE.md` | `score-label.test.ts`, `use-engine-analysis.test.tsx`, `engine-build.test.ts` (ядра) + `engine-analysis-panel.test.tsx`, `engine-client.test.tsx` (сборка, потоки, фолбэк) |
| Анализ позиции | `src/features/analysis/FEATURE.md` | `analysis-settings.test.ts`, `constants.test.ts`, `eval-cache.test.ts` (ядра) + восемь интеграционных (`analysis-*.integration.test.tsx`: deep-link, игра, перемотка, ввод позиции, меню хода, качество, движок, ссылка), `engine-settings.test.tsx` (ряд «Потоки») и `move-list.test.tsx` (одно меню на список) |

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
