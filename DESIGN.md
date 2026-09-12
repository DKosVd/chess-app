---
name: Chess Training Platform
description: Тёмный «Eval-мир движка» — графит, акцент «ход белыми», вердикты как строки оценки.
colors:
  midnight-graphite: "#0b0e12"
  graphite: "#12161d"
  steel: "#1a212a"
  steel-light: "#222b37"
  graphite-line: "#222a35"
  graphite-line-strong: "#313c4b"
  ice: "#e9eef4"
  ice-muted: "#a2adbb"
  ice-faint: "#7e8b99"
  graphite-ink: "#10151b"
  piece-white: "#eef2f6"
  piece-white-hover: "#dbe1e8"
  piece-white-active: "#c8d0da"
  verdict-good: "#53b383"
  verdict-miss: "#e0605a"
  verdict-hint: "#d9a441"
  verdict-info: "#7fa7dc"
  verdict-on-good: "#07130c"
  verdict-on-miss: "#ffffff"
typography:
  display:
    fontFamily: "'Inter', 'Segoe UI', system-ui, -apple-system, sans-serif"
    fontSize: "1.875rem"
    fontWeight: 600
    lineHeight: 1.25
    letterSpacing: "-0.025em"
  title:
    fontFamily: "'Inter', 'Segoe UI', system-ui, -apple-system, sans-serif"
    fontSize: "1rem"
    fontWeight: 600
    lineHeight: 1.5
    letterSpacing: "-0.01em"
  body:
    fontFamily: "'Inter', 'Segoe UI', system-ui, -apple-system, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: "ui-monospace, 'SFMono-Regular', 'Cascadia Code', 'JetBrains Mono', Consolas, monospace"
    fontSize: "0.75rem"
    fontWeight: 500
    letterSpacing: "0.22em"
  micro:
    fontFamily: "ui-monospace, 'SFMono-Regular', 'Cascadia Code', 'JetBrains Mono', Consolas, monospace"
    fontSize: "0.625rem"
    fontWeight: 500
    letterSpacing: "0.08em"
rounded:
  sm: "0.375rem"
  md: "0.5rem"
  lg: "0.75rem"
  full: "9999px"
spacing:
  xs: "0.25rem"
  sm: "0.5rem"
  md: "0.75rem"
  lg: "1rem"
  xl: "1.5rem"
  xxl: "2rem"
  3xl: "2.5rem"
components:
  button-primary:
    backgroundColor: "{colors.piece-white}"
    textColor: "{colors.graphite-ink}"
    rounded: "{rounded.md}"
    height: "40px"
    padding: "8px 16px"
  button-primary-hover:
    backgroundColor: "{colors.piece-white-hover}"
  button-primary-active:
    backgroundColor: "{colors.piece-white-active}"
  button-outline:
    backgroundColor: "transparent"
    textColor: "{colors.ice}"
    rounded: "{rounded.md}"
    height: "40px"
    padding: "8px 16px"
  button-ghost:
    backgroundColor: "transparent"
    textColor: "{colors.ice-muted}"
    rounded: "{rounded.md}"
    height: "32px"
    padding: "0 12px"
  button-danger:
    backgroundColor: "{colors.verdict-miss}"
    textColor: "{colors.verdict-on-miss}"
    rounded: "{rounded.md}"
    height: "40px"
  input:
    backgroundColor: "{colors.steel}"
    textColor: "{colors.ice}"
    rounded: "{rounded.md}"
    height: "40px"
    padding: "8px 12px"
  card:
    backgroundColor: "{colors.graphite}"
    textColor: "{colors.ice}"
    rounded: "{rounded.lg}"
    padding: "24px"
---

# Design System: Chess Training Platform

## Overview

**Creative North Star: «Eval-мир движка»**

Тёмная тренировочная платформа строится как **строгий трекер** внутри «комнаты шахматного движка»: пользователь работает с доской и цифрами, а не с игровым украшательством. Глубокий графит фона, панели-«слои» и светлый текст сведены к инструментальной тишине — сканируемость и плотность выше декора, эмоция разрешена только в **вердиктах** (результатах решений) и редком светлом акценте действия.

Главный приём мира — инверсия ожидаемого: на тёмной доске **действие — светлая фигура**, поэтому акцент (кнопки, активный фильтр, выбранное) заливается «светом фигуры» (#eef2f6), а не цветным пятном. Цвет появляется точечно и только со смыслом оценки: зелёный «верно», красный «промах», янтарный «с подсказкой», синий «анализ». Визуальный ряд напоминает окно движка и строку оценки — отсюда табличные цифры, моноширинные подписи и «полоса оценки» (белые→чёрные).

Мир фиксирован (см. `PRODUCT.md`: тёмная тема «в духе Aimchess», не копия; CSS-токены — константа). Дизайн-решения ниже документируют существующую реализацию, не заменяют её.

**Key Characteristics:**
- Тёмный графит как база; светлые поверхности — только поднятые слои (input/hover/active).
- Акцент = «свет фигуры» (почти белый); применяется скупо — на действии и активном состоянии.
- Цвет = язык вердиктов, не украшение: good/miss/hint/info появляются только при оценке.
- Тихие и точные компоненты: лёгкие рамки, скругления 6–12px, состояния через фон/цвет, без теневой «мультяшности».
- Моноширинные подписи (кикеры, бейдж тира) — «технический» голос трекера; табличные цифры для рейтингов и оценок.
- Анти-референсы: никакого неона/«киберпанка», глянца, игровой мультяшности, «пузырьковых» скруглений.

## Colors

Палитра — холодный графит с сине-серым подтоном и почти ахроматический светлый акцент; цветные вердикты — умеренно насыщенные, «приглушённый свет» на тёмном.

### Primary
- **Свет фигуры** (`#eef2f6`): действие — главные кнопки, активный фильтр/чип, выбранный nav-пункт. Текст на нём — тёмные «графитовые чернила». Оттенки наведения/нажатия — `#dbe1e8` / `#c8d0da` (та же светлота, чуть глубже).
- **Вердикты** (акцентные, но смысловые): **Вердикт «верно»** (`#53b383`), **Вердикт «промах»** (`#e0605a`), **Вердикт «подсказка»** (`#d9a441`), **Анализ** (`#7fa7dc`). Используются заливкой/текстом только в статусах, результатах, оценках движка.

### Neutral
- **Полночный графит** (`#0b0e12`): фон страницы.
- **Графит** (`#12161d`): панель/карточка.
- **Сталь** (`#1a212a`): поднятая панель, поле ввода; **Светлая сталь** (`#222b37`) — hover/активное поле.
- **Линия графита** (`#222a35`) / **Контур графита** (`#313c4b`): разделители / заметные рамки и focus-рамка поля.
- **Лёд** (`#e9eef4`): основной текст; **Приглушённый лёд** (`#a2adbb`) — вторичный; **Тусклый лёд** (`#7e8b99`) — подписи/третичный (AA ≥ 4.5:1 на всех поверхностях). **Графитовые чернила** (`#10151b`) — текст на светлой заливке.

### Named Rules
**The Verdict-Only Color Rule.** Зелёный, красный, янтарный и синий используются только там, где у пользователя есть оценка/статус (результат, вердикт, анализ). Декоративное цветовое пятно без смысла — запрещено.

**The Rare Light Rule.** Светлая заливка «света фигуры» занимает на экране меньше 10% и означает «действие/активно». Её редкость и есть сигнал.

## Typography

**Body Font:** Inter (fallback: Segoe UI, system-ui, sans-serif)
**Label/Mono Font:** системный моноширинный стек (ui-monospace, SFMono, Cascadia Code, JetBrains Mono, Consolas)

**Character:** нейтральный, «инструментальный» Inter с включёнными OpenType-фичами (`cv02/cv03/cv04/cv11` — более «человечные» однозначные формы) + технические моноширинные подписи. Контраст ролей строится весом и цветом, а не кеглем: один базовый размер ~14px, заголовки страниц ~30px.

### Hierarchy
- **Display** (600, 1.875rem / `text-2xl sm:text-3xl`, lh 1.25, tracking -0.025em): заголовок страницы; только один на экран.
- **Title** (600, 1rem, tracking -0.01em): заголовки карточек, секций.
- **Body** (400, 0.875rem, lh 1.5): основной текст; muted-вариант для вторичного, faint для подписей.
- **Label** (mono 500, 0.75rem, ls 0.22em, uppercase): кикеры над заголовками, бейдж тира, «технические» подписи; цифры рейтинга/оценок — `tabular-nums` (класс `.tabular`).
- **Micro** (mono 500, 0.625rem/10px, ls 0.08em, uppercase): самая мелкая техническая метка — бейдж тира в шапке, «твой ход/авто-ход» в MoveTrainer, маркеры дерева партий, бейдж на экране тарифов. Только mono-uppercase, никогда для читаемого текста.

### Named Rules
**The Mono-Tech Rule.** Моноширинный шрифт с разрядкой — только для «технического голоса»: кикеры, тир, идентификаторы, мелкие метрики. Обычный текст никогда не набирается mono.

## Layout

Каркас — центрированная колонка `max-w-6xl` (1152px) с вертикальным ритмом: шапка `h-14`, контент `py-8 sm:py-10`, футер `py-5`. На `md+` — левый сайдбар навигации `w-56` (sticky), на малых экранах — горизонтальная полоса навигации под шапкой (без сворачивающегося меню). Промежутки между карточками — `gap-2…gap-8` (8–32px), внутренние отступы карточек `p-6` (24px). Страницы-списки — одна колонка с карточками и `gap-5`; строки списков — `py-2 px-3` с рамкой и фоном `surface-2/60`. Шапка — полупрозрачный фон + `backdrop-blur` поверх скролла.

## Elevation & Depth

Система **плоско-тональная с гибридной тенью**: глубина передаётся в первую очередь слоями поверхности (фон → panel → поднятая панель), а не тенями. Тени зарезервированы: карточка — «hairline» светлая грань сверху + мягкая тень вниз; всплывающие (поповер/модалка) — глубже.

### Shadow Vocabulary
- **shadow-card** (`0 1px 0 0 rgba(255,255,255,0.03) inset, 0 8px 24px -12px rgba(0,0,0,0.6)`): карточки/панели; едва «приподнимает» от фона.
- **shadow-pop** (`0 12px 32px -8px rgba(0,0,0,0.7)`): модалки, меню, всплывающие слои.

### Named Rules
**The Layer-Not-Shadow Rule.** Сначала глубина слоями фона (background/surface/surface-2); тень — только чтобы отделить карточку/поповер от родительского слоя, никогда для «парящих» декоративных элементов.

## Shapes

Скругления — единая шкала 6/8/12px (`--radius-sm/md/lg`) + `full` для пилюль: инпуты и кнопки `md` (8px), карточки `lg` (12px), мелкие бейджи/микро-элементы `sm` (6px). Рамки — 1px, «линия графита» для разделителей и «контур графита» для заметных границ (outline-кнопки, поля, dashed-гейты). Мини-доска-марка бренда — почти квадрат (`rounded-[3px]`) с клетками 2×2: квадратная геометрия — «доска», а не пузыри.

## Components

### Buttons
- **Shape:** `rounded-md` (8px), высота `h-10` (40px), px-4; мелкий размер `h-8` (32px) px-3.
- **Primary:** заливка «свет фигуры», текст «графитовые чернила», weight 500; hover `piece-white-hover`, active `piece-white-active`, transition только цвета. Это главный «белый ход» экрана — один на экран.
- **Outline:** прозрачный, рамка `border-strong`, текст `ice`; hover — фон `surface-2`. Используется для второстепенных действий рядом с primary.
- **Ghost:** прозрачный, текст muted; hover — фон `surface-2`, текст `ice`. Для тихих действий (logout, назад).
- **Destructive / Success:** заливка вердиктом (danger/success), текст `on-danger`/`on-success` — только смысловые подтверждения.
- **Hover / Focus:** цвет фона меняется плавно; клавиатурный фокус — кольцо `--ring` (2px, `outline`), состояние видно и без цвета.

### Filter chips (чипы выбора/фильтров)
- **Style:** `rounded-md`, рамка 1px, px-3 py-1.5, text-sm.
- **State:** неактивный — фон `surface-2`, рамка `border-strong`, текст muted (hover → `ice`); **активный — инверсия**: заливка «свет фигуры», рамка `primary`, текст «чернила». aria-pressed обязателен.

### Cards / Containers
- **Corner Style:** `rounded-lg` (12px).
- **Background:** `surface` (графит); вложенные секции/строки — `surface-2/60`.
- **Shadow Strategy:** `shadow-card` (см. Elevation); **Border:** 1px `border`; dashed-вариант `border-strong` — для «мягких гейтов» (нет доступа по тиру).
- **Internal Padding:** `p-6` (24px); заголовок/описание карточки — `space-y-1.5`; футер-строка с разделителем `border-t` + `pt-4`.

### Inputs / Fields
- **Style:** `rounded-md`, фон `surface-2`, рамка 1px `border-strong`, текст `ice`, placeholder `ice-faint`; высота `h-10`, px-3, text-sm.
- **Focus:** убирается outline, добавляется кольцо `ring` (2px `--ring`) — светло-серое, видимое на графите.
- **Error / Disabled:** текст/рамка вердиктом для ошибки формы; disabled — opacity 50, cursor-not-allowed.

### Navigation (AppNav)
- **Style:** пункты — `rounded-md px-3 py-2 text-sm font-medium`, transition цвета.
- **State:** активный — фон `surface-2`, текст `ice` (+ `aria-current="page"`); неактивный — текст muted, hover — фон `surface-2/60` и `ice`. Тир в шапке — моноширинный бейдж `10px uppercase ls-wide` на `surface-2`.

### Signature: Status/Tone badge
- Статусы ревью/результатов — маленькие `rounded-md`-бейджи с рамкой: `px-2 py-0.5 text-xs font-medium`, цвет рамки/текста — тон вердикта (good/miss/hint/info). Без заливки — «тихий» статус, читаемый, но не кричащий.

### Единая лестница качества хода
Одна шкала качества для всех поверхностей (дриллы, разборы, панели движка) — по **потере в пешках** от лучшего хода. Источник правды: `src/lib/move-quality.ts` (числа) + `src/ui/move-quality-label.ts` (подписи `STR.quality` и классы тонов).

| Потеря | Качество | Тон |
|---|---|---|
| `0.00` | лучший ход | success |
| `≤ 0.01` | отличный ход | success |
| `≤ 0.35` | хороший ход | success |
| `≤ 0.70` | неточность | warning |
| `≤ 1.50` | ошибка | danger |
| `> 1.50` | грубая ошибка | danger |

- Бейдж качества — тот же «Status/Tone badge»: `rounded-md border px-2 py-0.5 text-xs font-medium` с тоном из таблицы, без декоративной заливки.
- Число потери в интерфейсе — моноширинное, со знаком минус и двумя знаками (`−0.68`), без слова «пешки» рядом; нулевая потеря числом не показывается.
- `0.35` — общий порог «хорошего хода» для счётчиков (`MOVE_QUALITY_GOOD_MAX_CP`), не дублировать его в фичах.

## Do's and Don'ts

### Do:
- **Do** использовать заливку «света фигуры» только для одного главного действия/активного состояния на экране.
- **Do** передавать глубину слоями фона (background → surface → surface-2) раньше, чем тенями.
- **Do** выводить цифры рейтинга/оценок табличными (`tabular-nums`) и в «техническом» mono-контексте, где уместно.
- **Do** давать клавиатурному фокусу видимое кольцо `--ring` — состояние не должно быть только цветовым.
- **Do** прятать недоступное по тиру (скрыть, не блокировать) — мягкие dashed-гейты с CTA на тарифы.

### Don't:
- **Don't** вводить неоновые/«киберпанк»-градиенты, глянец или glow-эффекты — мир графита тихий.
- **Don't** использовать игровую мультяшность, конфетти, «пузырьковые» скругления больше 12px для контента.
- **Don't** красить декоративно без смысла оценки: цветные вердикты — только там, где есть статус/результат.
- **Don't** использовать светлую тему или яркие заливки фона: тёмный графит — константа продукта.
- **Don't** смешивать модели доски и режимы: визуально доска — единый `InteractiveBoard` (клетки `#chessboard-square-*`), политики режимов не меняют её внешний вид.
