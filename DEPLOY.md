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
`/fonts/`, `/engines/`, `*.wasm`); звуки —
неделя (имена без хеша содержимого).

**Документ (`/index.html`) — `no-cache`.** `expires -1;` стоит **в самом
`location /`**: `try_files` отдаёт документ в том же location, поэтому заголовок
получает любой адрес SPA (замерено: у отдельного `location = /index.html`
заголовки на ответ `/catalog` не приезжали). Без него браузер вправе применить
эвристическую свежесть и отдать старый HTML, который ссылается на уже удалённые
ассеты, — со стороны это выглядит как «нужен Ctrl+Shift+R». Почему `expires`, а не
`add_header`, — в «Граблях nginx» ниже.

**Инвалидация `immutable`-файлов — только сменой адреса.** Год кэша безопасен,
пока URL меняется вместе с содержимым: у `/assets/` в имени хеш, а у движка
(`/engines/…`) — версия из `ENGINE_FILES_VERSION` (клиент сам приписывает `?v=`).
Подняли версию — и HTTP-кэш считает это новым адресом. Никакой заголовок до уже
сохранённого `immutable`-ответа не доедет: браузер за файлом просто не пойдёт —
править файлы и их заголовки «на месте» нельзя.

**Проверка после выкладки:**

```bash
H=https://example.com
curl -sI $H/ | grep -iE 'cross-origin|strict-transport|referrer-policy|x-frame'
curl -sI $H/ | grep -i cache-control                       # no-cache — документ не кешируется
curl -sI $H/catalog | grep -i cache-control                # no-cache — и SPA-маршрут тоже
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
  и изоляция пропадёт (движок молча станет однопоточным). Поэтому `no-cache`
  документа задаётся **`expires -1;`** (он не считается `add_header`), а не
  `add_header Cache-Control`.
- **`expires -1` и `add_header Cache-Control` вместе — два заголовка.** Первое
  всё равно отдаёт `Cache-Control: no-cache`, второе добавляет свой — в ответе
  две строки `Cache-Control` (проверено на nginx: `no-cache` и
  `no-store, no-cache, must-revalidate, …`), а вместе с ними теряются все
  серверные `add_header` (COOP/COEP, HSTS, nosniff, `X-Frame-Options`,
  `Referrer-Policy`) — их в ответе того же блока уже нет. `no-store` документу не
  нужен: он запрещает и bfcache, и дисковый кеш целиком, а `no-cache` уже требует
  ревалидации каждого захода. Выберите одно: только `expires -1;`.
- **Подстановка `try_files` не переключает location.** Запрос `/catalog`, которого
  нет на диске, отдаётся документом **в конфиге `location /`** — заголовки
  соседнего `location = /index.html` к нему не применяются (проверено замером).
  Поэтому `expires -1` живёт в `location /`; если заголовка нет на `/catalog` —
  смотри, не уехал ли он в отдельный блок. Обратная сторона: тот же `no-cache`
  получают файлы в корне выкладки (иконки, `logo.svg`) — их немного.
- `types {}` в `location` **заменяет** карту MIME целиком, а не дополняет: пустой
  блок ставим только там, где отдаётся ровно один файл (`.wasm`).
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
после билда (плагин `strip-non-artifact-files`), а этап `release` в `pipeline.yml` повторяет это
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
- **Медиа приходит со своего домена или с CORS — и только так.** Адрес из
  `cover.url`/`video.url` клиент отдаёт в разметку **как есть** (`lib/media-url.ts`),
  ничего через наш сервер не носит. Документ живёт под `COEP: require-corp`, а она
  отменяет чужой подресурс без `Cross-Origin-Resource-Policy` или
  `Access-Control-Allow-Origin` (`net::ERR_BLOCKED_BY_RESPONSE...`). Поэтому
  хранилище/CDN **обязано пускать наш домен по CORS** (или бэкенд отдаёт медиа
  относительным адресом своего пути `GET /api/v1/media/{id}/file` — он своего
  origin, идёт через `location /api/` и грузится без CORP/CORS). **Видео-файлы
  клиент играет прямой ссылкой хранилища** (presigned S3, решение пользователя
  2026-11-02) — значит **CORS хранилища обязателен**: `Access-Control-Allow-Origin`
  для нашего домена (`GET`, `HEAD`, заголовок `Range` — безопасный для медиа, но
  `ExposeHeaders: Content-Range, ETag` нужен для перемотки). Проверка —
  `curl -s -D - -o /dev/null -H "Origin: https://<домен>" '<presigned-url>' | grep
  -i access-control`. Проверка —
  `curl -s -D - -o /dev/null -H "Origin: $H" <адрес-медиа> | grep -i access-control`.

  Прежний обходной путь `/media-proxy` (клиент носил чужой адрес своим путём, а
  nginx — с `set $media_upstream`, `resolver` и обязательным
  `proxy_ssl_server_name on`, иначе хранилище отвечало 502) убран решением
  пользователя 2026-10-16: хостинг медиа отдаёт всё сам, лишнее звено не нужно.
  Урок той истории остаётся полезным вообще: **внешний HTTPS-прокси в nginx без SNI
  отвечает 502**, и в dev этого не видно — `http-proxy` Vite SNI отправляет сам.

- **Медиа-элементы просят свой файл в режиме CORS** (`crossorigin="anonymous"`
  у `<img>` обложек и `<video>`): обычный запрос под `require-corp` отменяется, а
  CORS-запрос политике безразличен — ему хватает `Access-Control-Allow-Origin` от
  хранилища. Проверено замером в изолированном документе (2026-10-16): чужая
  картинка без атрибута не грузится (`ERR_FAILED` — тот самый
  `NotSameOriginAfterDefaultedToSameOriginByCoep` в консоли), с атрибутом грузится,
  а `crossOriginIsolated` остаётся `true`. Если картинка всё равно не грузится,
  значит хранилище не отдаёт ACAO — тогда `curl -sI <адрес-обложки> | grep -i
  access-control` (пусто — вопрос к хранилищу/CDN, а не к клиенту).

  Плеер чужого хостинга играем **его вставкой** (`iframe`) — и единственное, что
  ломала `require-corp` до 2026-11-02, была именно она: такой кадр требует
  `Cross-Origin-Resource-Policy` или CORS от самого хостинга. **Теперь страница
  плеера отдаётся своим путём** — `location ^~ /video/` в
  `deploy/nginx.conf.example` носит её с нашего origin, а клиент собирает
  `/video/<путь>?<подпись>` (`hostedPlayerPath` в
  `src/features/video/utils/video-source.ts`). Свой origin политике безразличен:
  CORP/CORS от хостинга не нужны, и `credentialless` у рамки остался только
  страховкой на случай, если переписывание не сработало. Прямую вставку без
  прокси пробовали в 0.115.8 — кадр снова оказался пустым, поэтому прокси вернули
  (0.117.0).

  Правила этого location — они же ответ на «а это не открытый прокси / SSRF?»:

  | Что | Почему так |
  |---|---|
  | `proxy_pass https://<один-хост>/;` — без `$arg_*`, без `resolver`, без переменных | подставить хост снаружи нечем: клиент выбирает только путь внутри этого хоста — и это ровно то, что ему разрешено. Сторож — `src/deploy-config.test.ts` |
  | `proxy_set_header Cookie ""` и `Authorization ""` | браузер пришлёт наши HttpOnly-куки на наш `/video/...`, и без этого nginx переслал бы их чужому хосту — утечка сессии, а не косметика |
  | `limit_except GET HEAD OPTIONS { deny all; }` | только чтение: страницу смотрят, а не пишут в неё |
  | `proxy_ssl_server_name on;` | без SNI внешний HTTPS-прокси отвечает 502, и в dev этого не видно |
  | `proxy_hide_header X-Frame-Options` / `Content-Security-Policy` и `add_header Cross-Origin-Embedder-Policy "unsafe-none"` | чужой документ запрещает вставку, а свой `add_header` в location заодно рвёт наследство серверных COOP/COEP — кадру изоляция не нужна и вредна |
  | `access_log off;` | подпись живёт в query и в логи доступа попадать не должна |
  | `proxy_buffering off;` | перемотка и быстрый старт: `Range` проходит, а nginx не копит ответ |
  | `limit_req` (зона `video` объявляется в `http{}`) | без него домен становится бесплатным реле и обходит hotlink-защиту хостинга |

  **Выкладка — сначала nginx, потом фронт.** Обратный порядок даёт 404 вместо
  кадра: клиент уже просит `/video/...`, а location ещё нет.

  **Как понять, идёт ли видео-поток через нас.** Через прокси идёт только **HTML
  страницы плеера**; сам поток плеер тянет со своего CDN, и лимита хостинга это
  не касается. Сегменты попадут к нам только если страница строит адреса
  относительно своего пути. Проверка — одним взглядом: DevTools → Network →
  фильтр **по своему домену** (`domain:example.com`), а не по слову `video` (оно
  цепляет и чужие хосты плеера). У строки `/video/…` `Size` в десятках килобайт и
  `Type: text/html` — поток идёт мимо; мегабайты и `mpegurl`/`mp2t`/`dash+xml`/
  `mp4` — через нас. Серверный вариант — временный
  `access_log /var/log/nginx/video-proxy.log;` в блоке (формат `combined` пишет
  query, а там подпись: включать на время замера).

  **Что видно в панели сети и нашими запросами не является** (замер 2026-11-02).
  Наш — только запрос к **нашему домену** по пути `/video/…`; всё, что идёт на
  `*.yandex.net`/`yccdn`, — CDN хостинга: манифест
  `packman.video.cloud.yandex.net/…/manifest.mpd`, DASH-фрагменты
  `yccdn-*.yccdn.cloud.yandex.net/…/fragment-N-v1.m4s`, телеметрия
  `log.video.cloud.yandex.net/log` и `/v2/perf`. Их бывают десятки за просмотр —
  это трафик хостинга; лимит 25 запросов/с на IP считает только запросы к нашему
  сайту.

  **Не путать с признаком прокси:** у этих ответов будет
  `Access-Control-Allow-Origin: https://<наш домен>` и
  `Access-Control-Allow-Credentials: true` — так CDN отвечает на CORS-запрос
  (браузер сам приложил `Origin: <наш домен>`). Через наш прокси запрос был бы
  **same-origin**, и CORS-заголовков в ответе не было бы вовсе; к тому же у нас
  проксируются только `/video/` и `/api/`, а `/v2/perf` — не они (такой путь
  отдал бы `location /`).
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

## Favicon

Единый источник — `public/logo.svg`: **наша пешка** из набора фигур
(`public/pieces/default/wp.svg`, те же два `path`) на акцентном фоне `#2563eb`.
Логотип не рисуется отдельно — правка фигуры в наборе должна повторять её здесь.
Перегенерировать `public/favicon.ico` (16/32/48 PNG внутри одного ICO — браузеры
берут нужный размер):

```bash
# 1. логотип 512×512 (SVG → PNG; qlmanage есть в macOS)
qlmanage -t -s 512 -o /tmp public/logo.svg
# 2. размеры 16/32/48 для ICO
for s in 16 32 48; do sips -z $s $s /tmp/logo.svg.png --out /tmp/fav-$s.png; done
# 3. favicon.ico — фрагменты PNG в одном ICO
python3 - <<'PY'
import struct
sizes, chunks = (16, 32, 48), []
for s in sizes:
    chunks.append((s, open(f'/tmp/fav-{s}.png', 'rb').read()))
head = struct.pack('<HHH', 0, 1, len(chunks))
offset = 6 + 16 * len(chunks)
dir = b''
for s, data in chunks:
    dir += struct.pack('<BBBBHHII', s, s, 0, 0, 1, 32, len(data), offset)
    offset += len(data)
open('public/favicon.ico', 'wb').write(head + dir + b''.join(d for _, d in chunks))
PY
```

## CI/CD (GitHub Actions)

Воркфлоу лежат в `.github/workflows/`. Сборка идёт на GitHub-раннере, версии
хранит GitHub Release (бесплатно), на сервер льётся **одна** версия.

**Один путь на пуш — `pipeline.yml`** (решение пользователя 2026-10-17: «ci →
release → deploy, всё автоматически; красный этап останавливает следующие»):

| Этап (`job`) | Что делает | Остановит следующие? |
|---|---|---|
| `check` | `pnpm install --frozen-lockfile` → `pnpm run check` (полный гейт) | да |
| `release` | прод-сборка (`VITE_USE_MOCKS=0`) → архив `strong-moves-v<version>.tar.gz` → релиз `v<version>` из `package.json` (создаёт тег у проверенного коммита; если версия уже выпущена — перезаписывает архив) | да |
| `deploy` | архив из этапа `release` тем же битом (artifact) → `rsync --delete` прямо в `$DEPLOY_PATH` (одна версия; `engines/` исключён) → smoke-проверка `curl -f` | — |

Цепочка держится на `needs:` — упавший этап означает, что следующий просто не
запустится, а не «запустится и упадёт». Артефакт между этапами передаётся через
`actions/upload-artifact` / `download-artifact`, поэтому на сервер едет ровно та
сборка, которую проверил гейт.

| Ещё | Триггер | Что делает |
|---|---|---|
| `ci.yml` | **только PR** | тот же гейт; push в `main` его не дублирует (это делает `pipeline.yml`) |

Ручной повтор — `Actions → Pipeline → Run workflow` (например, после правки
секретов). Выкладку вручную «по выбору версии» больше не делаем: на сервере
всегда та версия, что прошла гейт в этом прогоне; старые версии остаются в
GitHub Release.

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
(например `/var/www/chess-app`). Необязательные: `DEPLOY_PORT` (если не задан —
воркфлоу выбирает первый доступный порт: из секрета, затем 22, затем 2233 — на
случай, если 22 временно закрыт), `DEPLOY_URL` — адрес прод-страницы для проверки
`curl -f` после выкладки.

`DEPLOY_PATH` согласован с `deploy/nginx.conf.example`: nginx отдаёт этот каталог
как `root`, а `/engines/` — алиасом на подкаталог `engines/` в нём.

### Что один раз настроить на сервере

- Каталог `DEPLOY_PATH` (содержимое релиза ложится прямо в него) и подкаталог
  `engines/` с полными сборками движка (`pnpm run fetch:engines` локально, затем
  копирование) — выкладка `engines/` не трогает.
- Публичный ключ раннера в `~/.ssh/authorized_keys` выкладывающего пользователя.
- На сервере нужны `tar` и `rsync` (оба есть в стандартных дистрибутивах).
