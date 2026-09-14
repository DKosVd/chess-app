# Движок игры: доска и режимы решения (board-engine)

Единый досковый модуль `src/features/board/` + как строить на нём режимы решения
(Session player на `SolutionTree`, челлендж на Lichess-`moves`, будущие режимы).

Источник правды по коду — сами файлы модуля; этот документ описывает **причины,
границы и приёмы**, которые не видны из сигнатур.

## Контекст (почему так)

- `react-chessboard` v5 — «тупая» доска: **сама фигуры не двигает**. Ход принят
  только когда мы отдаём новый `position` (FEN). Любой закоммиченный ход обязан
  пройти через `game.play(...)` → внутренний `setFen`.
- Клик-ход анимируется (мы сами меняем FEN без `manual drop`); drag-бросок
  библиотека помечает как `manual drop` — без анимации.
- Вся «механика» (живой chess.js, проверки, промоушен, цели, подсветки) — один раз
  в `board/`. Режимы отличаются только **политикой**: что считать верным ходом и
  что делать после (дерево vs линейный список, «ошибка двигает/не двигает позицию»,
  авто-ответ соперника, подсказки, итог).

## Слои модуля `src/features/board/`

| Файл | Роль | Содержит |
|---|---|---|
| `chess-utils.ts` | чистые функции, без React | `parseUci`, `playOn` (мутирует инстанс), `play(fen,uci)` → `{move,san,fen}\|null`, `uciToSan`, `promotionFor`, `turnOf`, `legalTargets`, типы `Side`/`ParsedUci`/`PlayedMove` |
| `use-chess-game.ts` | **владелец позиции** | живой `Chess` в ref, реактивен только `fen`; `play`/`tryMove`/`setPosition`/`legalTargetsFrom`/`pieceAt`, `sanHistory`/`moveHistory` |
| `use-board-input.ts` | интерактив | клик-ход (`selectSquare`), drag (`makeDrop`), выделение/точки/кольца в `squareStyles`; перехват превращения (`pendingPromotion` + `promote`/`cancelPromotion`); настраивается через `onMove` и `targetsFor` |
| `constants.ts` | тема | цвета клеток (`BOARD_LIGHT_SQUARE`/`BOARD_DARK_SQUARE`), цвета подсветок `HIGHLIGHT` (выбор/кольцо взятия/точка/шах), цвета стрелок `ARROW_COLORS`, координаты `NOTATION` (буквы/цифры: цвет — противоположной клетки, 11px, над фигурой — библиотечные коричневые под светлую доску на тёмной теме нечитаемы) |
| `promotion-picker.tsx` | панель превращения пешки | выбор Q/R/B/N поверх доски (SVG `defaultPieces`, цвет стороны), «Отмена» |
| `interactive-board.tsx` | единственная доска | `ChessboardProvider + Chessboard`, memo; пропсы `{fen, orientation?, squareStyles?, onPieceDrop?, onSquareClick?, promotion?, onPromotionPick?, onPromotionCancel?, arrows?, className?}`; сам добавляет кольцо шаха и палитру стрелок |

Политики верхнего уровня для ориентира: сессии/дриллы (`features/session`, `features/drills`), челлендж (`features/challenge`), курсы (`features/catalog`), разбор позиции (`features/analysis` — свободная игра за обе стороны + движок + стрелки + дерево ходов: позицию держит дерево (`lib/move-tree.ts`), а не `useChessGame`).

Правило границ: **в `board/` нет продуктовой логики** (результаты попытки,
подсказки, лидерборд, счёт). Если видишь в новом коде парс UCI или `new Chess(fen)`
— значит код должен звать `board/`, а не повторять его.

## Принципы

1. **Политика — сверху.** Режим = фиче-хук (например `features/session/position-solver.ts`,
   `features/challenge/use-lichess-puzzle.ts`), который держит `useChessGame` +
   `useBoardInput`, а сверху — только правила режима.
2. **`tryMove` ≠ `play`.** `tryMove` проверяет на копии (позиция не меняется);
   `play` коммитит. Политика решает: «ошибка не двигает позицию» — не звать `play`;
   «ошибку показать» — звать `play` и завершить.
3. **Несколько ходов подряд в одном обработчике — ок** (ход игрока + авто-ответ
   соперника): инстанс живёт в ref, `play` мутирует синхронно, `setFen` батчится.
4. **`onMove(from,to,promotion?)` возвращает `boolean`**: `true` = ход принят
   (позиция изменилась/режим завершён) — `use-board-input` сам сбросит выделение.
5. **История из рантайма**, а не свой массив: `game.sanHistory`, `game.moveHistory`
   (verbose `Move[]`). Пример группировки в пары — `position-player.tsx` (`groupMoves`).
6. **Мемо-доска и тики.** `InteractiveBoard` в `memo`: таймеры/счёт/рефетчи не должны
   ре-рендерить доску (иначе обрываются drag/клики). Счётчик — в изолированном
   компоненте (`RunningTimer` в челлендже), колбэки политик — через `useCallback`.
7. **Смена позиции без ремаунта** — `game.setPosition(fen)`; но проще и надёжнее
   ремаунт по ключу: `key={puzzleId}` / `key={positionId}`.
8. **Стрелки — тоже политика.** Доска показывает стрелки из пропса `arrows`
   (например, лучший ход движка — цвет даёт политика) и сама рисуемые мышью
   (правая кнопка; модификаторы → цвета `ARROW_COLORS`), очищая их по клику и
   смене позиции. Опцию библиотеки `clearArrowsOnClick` не трогаем: она гейтит
   и очистку при смене позиции — со `false` нарисованные стрелки «переехали» бы
   на новую позицию. Массив стрелок политика обязана держать стабильным по
   идентичности (`useMemo` по самому ходу): иначе мемо-доска перерисовывается на
   каждом тике движка.

## Как использовать (минимальный режим)

```ts
const game = useChessGame(startFen);        // 1) владелец позиции

// 2) политика: что делать с ходом игрока
const onMove = (from, to, promotion?) => {
  // проверь, верный ли ход; неверный -> верни false (или play + заверши)
  const played = game.play(uci);            // коммит (обновит FEN/историю)
  // при необходимости: game.play(ответСоперника)
  // при завершении: вызови onDone(...)
  return true;
};

// 3) интерактив (клик-ход/drag/подсветки)
const input = useBoardInput({ fen: game.fen, onMove, targetsFor? });

// 4) разметка
<InteractiveBoard
  fen={game.fen}
  orientation={...}          // 'white' | 'black'
  squareStyles={input.squareStyles}
  onPieceDrop={input.makeDrop}
  onSquareClick={input.selectSquare}
/>
```

Референс по `chess-utils` (чистые, вызывай откуда угодно):

| Функция | Что делает |
|---|---|
| `parseUci('e7e8q')` | `{from,to,promotion?}` |
| `play(fen, uci)` | применить на копии → `{move,san,fen}\|null` |
| `playOn(chess, uci)` | применить на живом инстансе (мутирует) |
| `uciToSan(fen, uci)` | SAN или `null` |
| `promotionFor(fen,from,to)` | `'q'` по умолчанию, если пешка дошла до края (интерактив — выбор фигуры: `needsPromotion` + пикер) |
| `needsPromotion(fen,from,to)` | `true`, если ход — легальное превращение пешки (тогда ждём выбор Q/R/B/N) |
| `legalMoveKinds(fen,from)` | `{клетка: 'move'\|'capture'}` — цели с типом (точка на «тихий», кольцо на взятие, вкл. en passant) |
| `kingInCheckSquare(fen)` | клетка короля стороны, чей ход, под шахом (или `null`) — красное кольцо на доске |
| `turnOf(fen)` | `'w'\|'b'` |
| `legalTargets(fen, from)` | легальные цели (для клик-хода по умолчанию) |

Референс по `useChessGame`:

| Член | Что делает |
|---|---|
| `fen` | текущая позиция (реактивная) |
| `turn` | чей ход |
| `sanHistory` / `moveHistory` | история (SAN / verbose `Move[]`) |
| `tryMove(uci)` | проверить без изменения → `Move\|null` |
| `play(uci)` | коммит → `Move\|null` |
| `setPosition(fen)` | новая стартовая позиция |
| `legalTargetsFrom(from)` | легальные цели |
| `pieceAt(square)` | `{type,color}\|null` (фильтр «свои фигуры») |

## Тесты модуля

Тесты доски живут рядом с кодом (канон — `TESTING.md`) и делятся на два уровня:
хелперы и хуки проверяются юнитами, а реальные режимы — интеграционно через
`<App/>` (клик-ход, потому что drag в jsdom не воспроизвести).

| Что проверяем | Файл |
|---|---|
| Хелперы chess.js: UCI/SAN/FEN, цели, типы ходов, превращение, шах, мусор без исключений | `chess-utils.test.ts` |
| Владелец позиции: `play`/`tryMove`, живой FEN и SAN, смена позиции и линии, обрезка линии | `use-chess-game.test.tsx` |
| Ввод: выделение и цели, отклонённый ход держит выделение, превращение кликом и drag, подсветка взятия точкой/кольцом | `use-board-input.test.tsx` |
| Панель превращения: четыре фигуры, отмена кнопкой и мимо, клик внутри не отменяет | `promotion-picker.test.tsx` |
| Координаты клеток: цвет из темы (противоположная клетка), 11px, буква в правом нижнем углу, цифра — в левом верхнем, глиф над фигурой | `interactive-board.test.tsx` |
| Доска в режиме: клик-ход, решение, превращение и пропуск | `session-solve.integration.test.tsx`, `drills-run.integration.test.tsx`, `review-flow.integration.test.tsx`, `challenge-run.integration.test.tsx`, `move-trainer.integration.test.tsx` |

Границы, которые тестами не закрыть: drag требует настоящих координат указателя
(в jsdom геометрии нет), поэтому путь `makeDrop` проверяем на уровне хука, а
клик-ход — в браузерном сценарии вручную.

## Как расширять (новый режим решения)

1. **Опиши вход**: откуда «правильные ходы» — `SolutionTree` (дерево узлов с
   `children`/`acceptedAlternatives`/`replyUci`, см. `features/session/position-solver.ts`)
   или линейный `moves[]` с авто-ходом соперника (см. `features/challenge/use-lichess-puzzle.ts`),
   или что-то новое (Chessable-линия курсов и т.п.).
2. **Создай фиче-хук политики** `features/<mode>/use-<mode>.ts`:
   - `useChessGame(стартовыйFen)` (для линейного формата — подставь FEN после
     авто-хода соперника или сыграй его через `play`);
   - реализуй `onMove(from,to,promotion?): boolean` — проверка хода по правилам
     режима, коммит через `game.play`, авто-ответы, завершение и колбэк итога;
   - `useBoardInput({fen: game.fen, onMove, targetsFor?})` — `targetsFor` передавай,
     если кликабельны не все легальные ходы, а только ходы режима (пример:
     дерево в `position-solver`);
   - верни наружу `{fen, ...состояния, ...input}`.
3. **Собери UI**: `InteractiveBoard` + свои панели/статусы. Разделяй статику и
   реактив (см. AGENTS.md); доску держи в `memo`-компоненте, таймеры — отдельно.
4. **Не трогай `board/` и чужие солверы**, если новый режим отличается политикой:
   это нормально — политики изолированы.

Критерий «сделано»: режим работает на моках от старта до итога (включая неверные
ходы и пропуск/таймер), `npm run build` зелёный, история/подсветки не конфликтуют,
коммит с описанием.

## Подводные камни (проверено)

- **Браузерная проверка доски**: свежая вкладка (HMR-загрязнённые ломают
  drag/клик), viewport высотой ~950px (длинные ходы `e1→e8` иначе вне окна).
- **Сравнение с ожидаемым ходом**: у UCI с превращением есть суффикс (`e7e8q`).
  Интерактивный промоушен теперь не подставляет `q` автоматически: `use-board-input`
  перехватывает легальное превращение (`needsPromotion`) и показывает пикер
  Q/R/B/N — политика получает полный `uci = from+to+выбранная` (образец —
  `use-challenge-puzzle.ts`), либо сравнивай `move.lan`.
- **Движок (stockfish) — отдельно**: `features/engine/` живёт сам по себе и лишь
  получает FEN (`EngineAnalysisPanel`); к досковому рантайму не относится.
