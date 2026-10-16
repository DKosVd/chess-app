# Деплой

Канон по продукту — `PRODUCT.md`, контракт — `FRONTEND.md`. Здесь только то, что
нужно хостингу, чтобы движок в браузере работал на полную.

## Что нужно от хостинга

| Требование | Зачем | Если не сделать |
|---|---|---|
| `Cross-Origin-Opener-Policy: same-origin` + `Cross-Origin-Embedder-Policy: require-corp` на HTML-документе | Включают кросс-оригин изоляцию → доступен `SharedArrayBuffer` | Многопоточная сборка не стартует, клиент молча считает однопоточной: разбор работает, потоки — нет |
| `.wasm` отдаётся как `application/wasm` | Движок стримит его в `WebAssembly.instantiateStreaming` | Загрузка движка падает: поток с `application/octet-stream` не инстанцируется |
| `gzip`/`brotli` для `.wasm` | Lite — 1.6 МБ, полная сборка — 94.5 МБ | Долгая первая загрузка движка (включается по тумблеру, но всё же) |
| Долгий `Cache-Control` на файлы движка | Имена версионированные (`stockfish-19-lite.wasm`), содержимое не меняется | Файлы перезагружаются на каждое открытие разбора |

Готовый пример — `deploy/nginx.conf.example` (там же разобраны две грабли nginx:
`add_header` не наследуется во вложенные блоки, и `types` в `location` заменяет
карту MIME целиком).

**Проверка после деплоя:** открыть прод, в консоли `crossOriginIsolated` должно
быть `true`; в разборе включить движок и открыть настройки — ряд «Потоки» должен
быть доступен (не выключен).

## Заголовки, кеш и HTTPS

Полный конфиг — `deploy/nginx.conf.example`: два блока (редирект HTTP → HTTPS и
HTTPS), плейсхолдеры в угловых скобках, блоки «МЕНЯЕТСЯ ПОД ДОМЕН» для второго
домена.

| Заголовок | Значение | Зачем |
|---|---|---|
| `Cross-Origin-Opener-Policy` | `same-origin` | изоляция → `SharedArrayBuffer` |
| `Cross-Origin-Embedder-Policy` | `require-corp` | то же |
| `X-Content-Type-Options` | `nosniff` | запрет MIME-sniffing |
| `Referrer-Policy` | `no-referrer` | URL не утекает во внешние ссылки |
| `X-Frame-Options` | `SAMEORIGIN` | кликджекинг; CSP `frame-ancestors` заменит |
| `Strict-Transport-Security` | `max-age=31536000` | прод всегда на HTTPS |

**HSTS — без `includeSubDomains`**, пока не все поддомены на валидном
сертификате: поддомен с самоподписанным перестанет открываться вообще, без
возможности «прожать» предупреждение. `includeSubDomains` — только когда все
поддомены на Let's Encrypt.

**Тот же `Cross-Origin-Embedder-Policy: require-corp` нужен и на файлах движка**
(`/engines/`, включая `.wasm`) — иначе воркер не поднимается вообще; почему и чем
это лечится, в разделе «Что ломается от `require-corp`».

**Кеш.** `immutable` — там, где имя файла версионированное (`/assets/`,
`/fonts/`, `/splash/`, `/engines/`, `*.wasm`); звуки —
неделя (имена без хеша содержимого); `/sw.js`, `/registerSW.js` и
`/manifest.webmanifest` — `no-cache`, иначе клиент застрянет на старой версии.

**Инвалидация `immutable`-файлов — только сменой адреса.** Год кэша безопасен,
пока URL меняется вместе с содержимым: у `/assets/` в имени хеш, а у движка
(`/engines/…`) — версия из `ENGINE_FILES_VERSION` (клиент сам приписывает `?v=`).
Подняли версию — и HTTP-кэш, и кэш service worker'а считают это новым адресом.
Никакой заголовок до уже сохранённого `immutable`-ответа не доедет: браузер за
файлом просто не пойдёт — править файлы и их заголовки «на месте» нельзя.

**Проверка после выкладки:**

```bash
H=https://example.com
curl -sI $H/ | grep -iE 'cross-origin|strict-transport|referrer-policy|x-frame'
curl -sI $H/sw.js | grep -i cache-control                 # no-cache
curl -sI $H/manifest.webmanifest | grep -i content-type   # application/manifest+json
curl -sI $H/engines/stockfish-19-lite.wasm | grep -i content-type  # application/wasm
curl -s -D - -o /dev/null "$H/api/v1/me" | grep -iE 'HTTP/|content-type'  # JSON и 401/200, а не HTML
# API обязано отвечать JSON: если на `/api/v1/*` прилетела SPA-оболочка (в nginx не
# настроен `location /api/` или он ведёт не туда), клиент считает это отказом, а не
# «пустым профилем» (`src/lib/api.ts`) — но симптом надо видеть на выкладке.
echo | openssl s_client -connect example.com:443 -servername example.com -showcerts 2>/dev/null | grep -c 'BEGIN CERTIFICATE'  # 2+
```

### Грабли nginx

- `add_header` **не наследуется** в блок, у которого есть свой `add_header`:
  достаточно добавить `add_header` в `location /` — документ потеряет COOP/COEP
  и изоляция пропадёт (движок молча станет однопоточным). Нужен явный `no-cache`
  на документе — `expires -1;` (он не считается `add_header`).
- `types {}` в `location` **заменяет** карту MIME целиком, а не дополняет: пустой
  блок ставим только там, где отдаётся ровно один файл (манифест, `.wasm`).
- **Регулярка перекрывает префиксный location.** `location ~* \.wasm$` побеждает
  `location /assets/` и `location /engines/`, а внутри regex-блока не работает
  `alias` — поэтому `/engines/` помечен `^~`. Без этого `/engines/*.wasm` ищется
  по `root` и отдаёт 404, тогда как `/engines/*.js` отдаётся: симптом —
  «полная сборка движка не стартует».

### ISPmanager

- `ssl_certificate`/`ssl_certificate_key` в vhost пишет и обновляет панель — эти
  строки в конфиге «её». `ssl_protocols`/`ssl_ciphers`/`ssl_prefer_server_ciphers`
  задаёт `include /etc/nginx/vhosts-includes/*.conf`, свои копии дают
  `directive is duplicate`.
- Сертификат должен отдаваться **цепочкой** (лист + промежуточный) — в конфиге
  указывается файл-цепочка (у ISPmanager суффикс `_crtca`). Один лист даёт
  `unable to verify the first certificate` в Firefox и части клиентов; Chrome и
  curl добирают промежуточный по AIA сами, поэтому проблема незаметна.
- Выпуск Let's Encrypt падает на **любом** имени из заявки, которое не резолвится,
  и панель откатывается на самоподписанный. Признак: `issuer = C=XX, CN=<домен>`,
  `Verify return code: 18`. Лечится списком ровно из резолвящихся имён (или
  A-записью для `www`).

## Файлы движка

| Что | Где | В git | В `dist` |
|---|---|---|---|
| Lite, однопоточная (`stockfish-19-lite-single.js/.wasm`, 1.7 МБ) | `/engines/` на хостинге | **нет** | **нет** |
| Lite, многопоточная (`stockfish-19-lite.js/.wasm`, 1.6 МБ) | `/engines/` на хостинге | **нет** | **нет** |
| Полная, однопоточная (`stockfish-19-single.js/.wasm`, 94.5 МБ) | `/engines/` на хостинге | **нет** | **нет** |
| Полная, многопоточная (`stockfish-19.js/.wasm`, 94.5 МБ) | `/engines/` на хостинге | **нет** | **нет** |

Файлов движка нет ни в репозитории, ни в артефакте сборки: все четыре сборки —
статика каталога `/engines/` на хостинге, куда их кладут руками один раз. Имена
файлов менять нельзя: `.wasm` движок ищет рядом с `.js` по тому же имени.


Скрипт кладёт файлы в `public/engines/` (каталог в `.gitignore`), и dev-сервер
отдаёт их по тем же путям, что прод (`/engines/stockfish-19.js`). На хостинге
положите те же четыре пары в каталог из `deploy/nginx.conf.example`.

**В артефакт движок не попадает ни в каком виде**: сборка вычищает `dist/engines`
после билда (плагин `strip-non-artifact-files`), а `release.yml` повторяет это
страховкой. Отсюда следствие: на `pnpm run preview` движка нет — проверять его в
`pnpm run dev` (dev-сервер отдаёт `public/` напрямую) или на живом стенде.

**Лицензия.** Сборки — из релиза
[nmrugg/stockfish.js v19.0.0](https://github.com/nmrugg/stockfish.js/releases/tag/v19.0.0),
лицензия движка GPLv3 (исходники и патчи — в том же репозитории). Меняя файлы,
обновите размеры в реестре `src/features/engine/constants.ts`.

**Про трафик.** Полную сборку выбирает сам игрок в настройках разбора («Движок:
Full»), поэтому качают её только те, кому нужна сила, и по одному разу — дальше
работает кеш браузера (имена файлов версионированные, стоит
`Cache-Control: immutable`). Если 94.5 МБ на пользователя станут проблемой, гейт
по тиру — правка одного места в `features/access`.

## Что ломается от `require-corp`

- Любой **cross-origin подресурс без `Cross-Origin-Resource-Policy`/CORS**:
  картинка, шрифт, iframe с чужого домена — перестанут грузиться. У нас внешних
  подресурсов нет (шрифты в `public/fonts`, API на том же домене) — это и делает
  включение изоляции дешёвым.
- **Медиа приходит исключительно от бэкенда и лежит на чужом хосте** (адрес из
  `cover.url`/`video.url`),
  и у него нет ни `Cross-Origin-Resource-Policy`, ни `Access-Control-Allow-Origin`
  (проверено запросом: 200 и ни одного CORS-заголовка). Браузер режет такую загрузку:
  `net::ERR_BLOCKED_BY_RESPONSE.NotSameOriginAfterDefaultedToSameOriginByCoep` —
  это и был баг «не грузятся изображения и видео» (2026-10-15). Лечится **своим
  прокси**: клиент отдаёт чужие адреса путём `/media-proxy/...`
  (`src/lib/media-url.ts` → `mediaSrcOf`), а сервер ведёт этот путь на хост медиа
  (`deploy/nginx.conf.example`, `location ^~ /media-proxy/`; в dev — прокси
  `vite.config.ts`). Требования к прокси:
  - `Host` = хост медиа (`proxy_set_header Host`): подпись S3 покрывает `Host`,
    иначе presigned-ссылка станет недействительной;
  - **`proxy_ssl_server_name on;`** — без него nginx не отправляет SNI (умолчание
    директивы — `off` и со статичным именем тоже), и хранилище отвечает **502**:
    это и была поломка прода 2026-10-16 (воспроизведена локально: без строки 502,
    с ней 200 `image/jpeg`, `Range` → 206). **В dev этого не видно**: прокси Vite
    (`http-proxy`) отправляет SNI сам, поэтому баг ловится только на стенде — и
    именно поэтому в этом же файле есть проверка прокси; сторож директив —
    `src/lib/media-url.test.ts`;
  - путь и `query` — как есть: подпись и срок лежат в query;
  - только `GET`/`HEAD` и `Range` (видео листают) — загрузок через этот путь нет.
    **Проверять прокси нужно `GET`-ом:** подпись привязана к методу, поэтому
    `curl -I` по подписанной ссылке даёт `403` даже на живом прокси (проверено).

  **Хост медиа в конфиге не хардкодим, а держим переменной** (`set $media_upstream`)
  и резолвим на каждом запросе (`resolver`, `proxy_ssl_server_name on`): со
  статичным `proxy_pass` имя резолвится **один раз при старте**, и смена IP у
  хранилища держит 502 до `nginx -s reload`. Значение — **хост из `cover.url`/
  `video.url` ответа API** (для CDN — его домен): подпись покрывает `Host`. Готового
  значения в примере нет нарочно — у каждого стенда свой, а устаревшее молча уводило
  бы медиа на чужой бакет (`media-host.example` — заглушка, её надо заменить).

  **Прокси отвечает 502 — что проверить (в этом порядке).** 502 отдаёт наш nginx,
  когда не смог дойти до хранилища; приложение тут ни при чём — оно получает тот же
  адрес и тот же текст ошибки. Сам `location` при этом на месте: блок действительно
  обработан (признак — наш `Cache-Control: private, max-age=3600` на ответе 502).
  1. **`proxy_ssl_server_name on` в блоке есть?** Это была причина прода
  2026-10-16: без SNI рукопожатие не проходит и **любой** запрос к прокси даёт 502.
  Лечится строкой в `location` + `nginx -t && systemctl reload nginx`.
  2. **Хранилище живо?** С любой *другой* машины (или из браузера) тот же адрес с
  `Host` хранилища → должен быть `200`. Если 200 есть, а сервер отдаёт 502 —
  причина на сервере (SNI, DNS, исходящие), а не в ссылке.
  3. **Сервер достаёт хранилище?** `curl -sI "https://$MEDIA_HOST/" | head -1`,
  затем `getent hosts "$MEDIA_HOST"`. Пусто/ошибка — у сервера нет исходящих
  на 443 или DNS (хостинг/фаервол/пустой `/etc/resolv.conf`).
  4. **`tail -5 /var/log/nginx/error.log`** — строка называет причину точно:
  `connect() failed (113: No route to host)` / `(110: Connection timed out)` —
  исходящие закрыты; `could not resolve host` — DNS; `no resolver defined to
  resolve …` — в блоке нет `resolver` (бывает при переменной в `proxy_pass`);
  `SSL_do_handshake() failed` — нет `proxy_ssl_server_name on` (см. пункт 1).
  После правки конфига — `nginx -t && systemctl reload nginx` и повторить
  `curl -s -o /dev/null -D - "$H/media-proxy/<путь-медиа>"` (именно `GET`).

  **Если исходящие на хранилище закрыть нельзя** — прокси не нужен вообще:
  бэкенд умеет отдавать байты сам (`GET /api/v1/media/{id}/file`, в спеке —
  «Stream bytes through the API (fallback when S3 is off)»). Достаточно, чтобы API
  возвращал в `cover.url`/`video.url` относительный адрес `этого` пути: он своего
  origin, идёт через `location /api/`, под `COEP` грузится без CORP/CORS, и весь
  класс поломок «502/504 на прокси» уходит вместе с ним (клиент такую форму уже
  понимает — `mediaSrcOf` оставляет свой путь как есть).

  Плеер чужого хостинга играем **его вставкой** (`iframe`) — и это единственное место,
  где `require-corp` может помешать уже чужому коду: такой кадр требует
  `Cross-Origin-Resource-Policy` или CORS от самого хостинга. Если их нет, кадр
  не покажется (`net::ERR_BLOCKED_BY_RESPONSE`), и со своей стороны это не
  чинится (проверено 2026-10-16 на одном из хостингов: ни `require-corp`, ни
  `credentialless` кадр не пропускают, и даже свой кадр без изоляции браузер
  блокирует). Что делать:

  1. **Проверить запросом:** `curl -sI <адрес-вставки> | grep -i cross-origin`.
     Нет `Access-Control-Allow-Origin`/`Cross-Origin-Resource-Policy` — кадр не
     встанет; варианты — попросить у хостинга **прямую ссылку на поток** (у потоков
     обычно есть CORS, а CORS-запрос под `require-corp` не блокируется) или отдать
     видео ссылкой «Открыть в новой вкладке»: `COEP` на навигацию не
     распространяется.
  2. **Помни:** о неудаче кадра браузер **не сообщает** — ни события, ни нашего
     текста на экране не будет. Симптом виден только в консоли
     (`ERR_BLOCKED_BY_RESPONSE`), поэтому такое проверяется глазами после
     выкладки, а не тестом.
- **COOP `same-origin`** убирает `window.opener` для чужого origin: cross-origin
  попапы (OAuth-флоу) придётся делать иначе. У нас таких нет.
- **Скрипт воркера движка** требует на своём ответе именно
  `Cross-Origin-Embedder-Policy: require-corp`: браузер считает воркер вложенным
  контекстом (как iframe). Без заголовка запрос рубится
  (`net::ERR_BLOCKED_BY_RESPONSE`; в devtools — «NOT-SET Cross-Origin-Embedder-Policy»)
  **даже когда файл лежит на том же домене**, а `Cross-Origin-Resource-Policy` в
  этом случае не помогает — проверено на стенде: без заголовков и с CORP запрос
  блокируется, с COEP движок поднимается и `.wasm` грузится. Поэтому локация
  `/engines/` в `deploy/nginx.conf.example` отдаёт COEP. Диагноз коварный:
  `fetch` того же файла из консоли отдаёт 200, а воркер не поднимается и движок
  молча не стартует.
- **Файлы движка с отдельного домена/CDN** — к COEP нужен ещё
  `Cross-Origin-Resource-Policy: cross-origin` (обычно его ставит сам CDN).

## Dev

Dev-сервер отдаёт те же заголовки (`server.headers` в `vite.config.ts`), поэтому
многопоточная сборка проверяется локально так же, как в проде; MSW и HMR при этом
не страдают — они с того же origin. Если заголовки в dev убрать, изоляции не будет
и клиент будет считать однопоточной: тесты на выбор сборки это ловят
(`features/engine/tests/engine-build.test.ts`).

## PWA (установка и офлайн)

Приложение — PWA: манифест `public/manifest.webmanifest`, иконки из `public/logo.svg`,
service worker (`vite-plugin-pwa` + Workbox) собирается в `dist/sw.js`.

**HTTPS обязателен.** Браузер включает service worker и установку только по HTTPS
(исключение — `localhost`). Пока прод по HTTP — PWA там не заведётся: офлайн и кнопка
установки появятся сами, как только включишь HTTPS, правок не нужно.

**Что нужно от nginx** (уже в `deploy/nginx.conf.example`):

| Требование | Зачем |
|---|---|
| `application/manifest+json` для `.webmanifest` | Chrome не примет манифест с другим MIME |
| `Cache-Control: no-cache` на `/sw.js` и манифесте | иначе клиент не увидит обновление приложения |

**Иконки.** Единый источник — `public/logo.svg`. Перегенерировать размеры
(`pwa-64/192/512`, `apple-touch-icon-180`, `favicon.ico`):

```bash
pnpm dlx @vite-pwa/assets-generator --preset minimal public/logo.svg
```

Фон в источнике **полноформатный** (без скруглений): платформы накладывают свою маску
сами, а прозрачные углы дают белый ореол на maskable-иконке. Один и тот же файл
`pwa-512x512.png` служит и обычной, и maskable-иконкой — пешка лежит в safe zone.

**Правила кэша** — в `src/pwa/sw-config.ts` (проверяются `sw-config.test.ts`):
оболочка в precache; lite-движок, шрифты и звуки — CacheFirst по требованию;
`/engines/**` и `/api/**` не кэшируются. В dev service worker выключен, чтобы не
спорить с MSW.

**Стартовые экраны iOS** (`public/splash/`, ссылки — в `index.html`) — кадр на время
запуска. У iOS нет универсального splash: на каждый размер свой медиа-запрос, а
картинка — та же иконка на фоне темы (`--padColor 081626` = `background_color`
манифеста). Генерировать (`<W>` × `<H>` — в пикселях экрана, напр. 1170 2532):

```bash
sips -p <H> <W> --padColor 081626 public/pwa-512x512.png --out public/splash/splash-<W>x<H>.png
```

Их **не** кладём в precache (`sw-config.ts`): iOS показывает splash **до** загрузки
страницы, service worker в нём не участвует. Быстрые действия установленного
приложения (`shortcuts` в манифесте) ведут на `/training-room`, `/analysis`, `/stats`.

## CI/CD (GitHub Actions)

Воркфлоу лежат в `.github/workflows/`. Сборка идёт на GitHub-раннере, версии
хранит GitHub Release (бесплатно), на сервер льётся **одна** выбранная версия.

| Воркфлоу | Триггер | Что делает |
|---|---|---|
| `ci.yml` | push в `main`, PR | `pnpm install --frozen-lockfile` → `pnpm run check` (полный гейт) |
| `release.yml` | публикация релиза в UI (+ запасной `workflow_dispatch`) | проверяет, что тег релиза = `v<version>` из `package.json` → гейт → прод-сборка (`VITE_USE_MOCKS=0`) → архив `strong-moves-v<version>.tar.gz` → прикладывает архив к релизу |
| `deploy.yml` | **вручную**, поле `version` | тянет архив выбранного релиза → кладёт прямо в `$DEPLOY_PATH` через `rsync --delete` (одна версия; подкаталог `engines/` исключён) |

**Установка зависимостей на раннере.** Оба воркфлоу ставят pnpm через
`pnpm/action-setup` (версия — из `packageManager` в `package.json`, один источник
с локальной машиной) и затем `pnpm install --frozen-lockfile`; кеш стора держит
`actions/setup-node` с `cache: pnpm`. Пост-инсталл-скрипты зависимостей pnpm 10+
по умолчанию **блокирует** — разрешённые точечно лежат в `pnpm-workspace.yaml`
(`allowBuilds`: `esbuild` — бинарник платформы, `msw` — `public/mockServiceWorker.js`).
Если добавится пакет, которому нужен пост-инсталл, его имя добавляется туда же:
без этого сборка на раннере упадёт не сразу и неочевидно.

**Релиз создаёт человек вручную.** Версию в `package.json` поднимает ассистент сам —
по коммитам (Conventional Commits: `feat` → minor, `fix` → patch,
`BREAKING CHANGE:`/`feat!` → major). Порядок: версия уже поднята → создаёшь релиз с
тегом `v<version>` (GitHub UI → Draft a new release) → публикуешь → воркфлоу
собирает и прикладывает архив. Тег, не совпавший с `package.json`, воркфлоу
отвергнет. Есть и запасной ручной запуск (`workflow_dispatch`): если релиза ещё нет,
он создаст тег и релиз из `package.json` сам.

**Выкладка ≠ история версий на сервере.** На сервере всегда ровно одна версия:
архив распаковывается во временный каталог и заменяет содержимое каталога выкладки
одной операцией (без подкаталога `dist` — файлы ложатся прямо в `DEPLOY_PATH`).
Откат — просто выложить прежний тег заново. Подкаталог `engines/` **исключён** из
выкладки: он в релиз не входит, а `rsync --delete` снёс бы движок со сборками.

### Секреты (Settings → Secrets and variables → Actions)

Обязательные: `DEPLOY_HOST`, `DEPLOY_USER`, `DEPLOY_SSH_KEY`, `DEPLOY_PATH`
(например `/var/www/chess-app`). Необязательные: `DEPLOY_PORT` (по умолчанию 22),
`DEPLOY_URL` — адрес прод-страницы для проверки `curl -f` после выкладки.

`DEPLOY_PATH` согласован с `deploy/nginx.conf.example`: nginx отдаёт этот каталог
как `root`, а `/engines/` — алиасом на подкаталог `engines/` в нём.

### Что один раз настроить на сервере

- Каталог `DEPLOY_PATH` (содержимое релиза ложится прямо в него) и подкаталог
  `engines/` с полными сборками движка (`pnpm run fetch:engines` локально, затем
  копирование) — выкладка `engines/` не трогает.
- Публичный ключ раннера в `~/.ssh/authorized_keys` выкладывающего пользователя.
- На сервере нужны `tar` и `rsync` (оба есть в стандартных дистрибутивах).
