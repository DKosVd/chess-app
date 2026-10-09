# Strong Moves

Фронтенд-клиент тренировочной шахматной платформы «в духе Aimchess»: персональный
ежедневный план по рейтинговой группе и бюджету времени, короткие тренировки с
мгновенной обратной связью движка (stockfish wasm в браузере), ревью, челлендж,
курсы MoveTrainer, диагностика и статистика.

UI — русский; тёмная тема «в духе Aimchess» на CSS-токенах.

## Канон и документация

| Документ | Содержание |
|---|---|
| `PRODUCT.md` | канон продукта: платформа, стек, пользователи, позиционирование, фазы и приёмка |
| `FRONTEND.md` | живой контракт клиента: сиды, политики режимов, эндпоинты, известные «дыры» API |
| `openapi.yaml` | контракт API (схемы) |
| `msw.md` | как работают dev-моки (MSW) |
| `board-engine.md` | единый модуль доски и политики режимов решения |
| `video.md` | видео-плеер (свой компонент над `<video>`): почему без библиотеки, какие атрибуты, CSP |
| `TESTING.md` | канон тестов: пропорции, критичные ядра, изоляция, как писать и запускать |
| `security.md` | план безопасности на прод (CSP, токены, заголовки) — пока не реализован |
| `AGENTS.md` | процессные правила разработки |
| `summary.md` | отчёты по фазам |

## Стек

React 19 + Vite 6 (ESM, TypeScript strict) · `wouter` (роутер) · `@tanstack/react-query` v5
(серверное состояние, `queryOptions`-фабрики по фичам) · `zustand` (локальное состояние,
только auth) · `react-chessboard` + `chess.js` · stockfish wasm · нативный `<video>` (видео) ·
`react-hook-form` · shadcn/ui + Tailwind CSS v4 · MSW (dev-моки) · качество: **oxc** —
`oxlint` + `oxfmt`.

## Быстрый старт

```bash
npm install
npm run dev        # http://localhost:5173
npm test           # тесты: unit (чистая логика) + integration (jsdom)
```

Конфиг окружения — локальный `.env` (gitignored; шаблон — `.env.example`).
По умолчанию из шаблона dev работает **на моках** (`VITE_USE_MOCKS=1`). Для реального
бэка/стенда задайте в своём `.env`: `VITE_USE_MOCKS=0` и `VITE_API_PROXY_TARGET=<адрес>`
(адреса внутренних стендов в репозиторий не коммитим).

### Демо-аккаунты

Пароль у всех — `password123`:

| email | тир | зачем |
|---|---|---|
| `lite@chess.local` | LITE | основной плеер: план, ревью, челлендж, курсы |
| `free@chess.local` | FREE | гейт-контент: лимиты каталога, без плана |
| `pro-student@chess.local` | PRO | премиум-курсы без ограничений |
| `editor@chess.local` | PRO (ADMIN + CONTENT_EDITOR) | админка (вне MVP, префикс `/admin`) |

`free@chess.local` есть в моках; на реальном стенде FREE-путь — через регистрацию.


## Переменные окружения

Все переменные — `VITE_`-префикс (попадают в клиент только так). Пример — `.env.example`.

| Переменная | По умолчанию | Назначение |
|---|---|---|
| `VITE_USE_MOCKS` | — (шаблон `.env.example`: 1) | `1` — MSW перехватывает `/api/v1/*` (dev на моках); `0`/пусто — запросы на реальный бэк |
| `VITE_API_PROXY_TARGET` | `http://localhost:8080` | target vite-proxy для `/api` при живом бэке; адрес стенда — только в локальном `.env` |

## Скрипты

Требуется **Node >= 24** (см. `.nvmrc`; скрипты используют type-stripping).

```bash
npm run dev           # dev-сервер (моки по умолчанию)
npm run build         # typecheck (tsc -b) + сборка (vite build)
npm run preview       # предпросмотр прод-сборки
npm run test          # тесты (vitest run)
npm run test:coverage # тесты с покрытием (пороги по критичным ядрам)
npm run typecheck     # tsc -b --noEmit
npm run lint          # oxlint (config: .oxlintrc.json)
npm run lint:fix      # oxlint --fix
npm run format        # oxfmt — форматирование в месте (config: .oxfmtrc.json)
npm run format:check  # oxfmt --check (CI/локальная проверка)
npm run check:fast    # lint + format:check + typecheck (гейт перед коммитом)
npm run check         # check:fast + тесты с покрытием + сборка + audit (полный гейт)
```

Форматтер настроен на `singleQuote` + `trailingComma: all`; документы (`.md`) и
`openapi.yaml` oxfmt не трогает (в игнорах).

**Pre-commit:** husky запускает `npm run check:fast` перед каждым коммитом
(зависимости ставятся через `npm install`, хук подхватывается сам).

## Структура

```
src/
  api/                 # тонкий слой запросов (по ресурсам)
  features/<feature>/  # фича: хуки (use-*.ts), queries.ts (queryOptions+ключи),
                       # компоненты, константы
  mocks/               # MSW: handlers + in-memory state + сид-данные
  pages/               # страницы-маршруты (тонкие: Header + Body)
  components/          # app-shell, route-loading, error-boundary, ui (shadcn)
  ui/strings.json      # все UI-строки (RU; файл данных, правки в PR без кода)
  ui/strings.ts        # реэкспорт STR (готовность к i18n)
  routes.ts            # единый источник маршрутов
  constants.ts         # общие константы
```

Единая доска и режимы решения — в `src/features/board/` (см. `board-engine.md`);
политики режимов — тонкие хуки поверх неё.

## Моки и реальный бэк

- **Dev-моки:** `VITE_USE_MOCKS=1` (в локальном `.env`, шаблон `.env.example`) →
  `src/mocks/browser.ts` поднимает MSW и перехватывает `/api/v1/*` до восстановления сессии.
  Состояние — in-memory в `src/mocks/state/*`, сиды — в `src/mocks/data/*` (контракт данных — легальность ходов, совпадение SAN, уникальность id — проверяет `src/mocks/data/catalog.test.ts`).
- **Реальный бэк:** `VITE_USE_MOCKS=0` и включённый proxy (`/api` →
  `VITE_API_PROXY_TARGET`, адрес — в локальном `.env`). CORS на бэке нет — ходим только через vite proxy.
- **Прод:** в сборке worker моков не остаётся — vite-плагин `exclude-msw-worker-from-build`
  удаляет `dist/mockServiceWorker.js` после `closeBundle`.

## Чек-лист деплоя (SPA на статический хостинг)

1. `npm ci && npm run lint && npm run format:check && npm run typecheck && npm run build`.
2. На прод `VITE_USE_MOCKS` не включать; задеплоить `dist/` (любой статический хостинг/CDN).
3. Роутинг: все пути — на `index.html` (SPA fallback) или остаться на хеш-роутинге.
4. Прод-безопасность (план в `security.md`, реализация отложена): CSP-заголовки,
   httpOnly-токены с ротацией, security-заголовки; перед выкатом — повторный XSS-скан.

## Процесс

Правила — в `AGENTS.md` (коммит после каждой фичи, `summary.md` после фазы,
проверки vercel/security-скиллов после изменений). Тесты пишем; CI/CD — GitHub
Actions (`.github/workflows/`: `CI`, `Release`, `Deploy`; детали — `DEPLOY.md`).
