# Сборки движка (Stockfish 19)

Файлы взяты из релиза [nmrugg/stockfish.js v19.0.0](https://github.com/nmrugg/stockfish.js/releases/tag/v19.0.0)
и не менялись: `.wasm` лежит рядом с `.js` и ищется движком по тому же имени —
переименование файлов ломает загрузку.

| Файлы | Сборка | Размер | Потоки | Изоляция (COOP/COEP) |
|---|---|---|---|---|
| `stockfish-19-lite-single.js` + `.wasm` | lite, однопоточная | 1.7 МБ | нет | не нужна |
| `stockfish-19-lite.js` + `.wasm` | lite, многопоточная | 1.6 МБ | до 32 (`Threads`) | нужна (`SharedArrayBuffer`) |

Полные сборки (`stockfish-19.js` и `stockfish-19-single.js`, ~94.5 МБ каждая) в
репозиторий не кладём: они лежат статикой `/engines/…` (см. `DEPLOY.md`), в
авто-выбор не входят и включаются только осознанно (`?engine=full`).

Лицензия движка — GPLv3, исходники и патчи: репозиторий nmrugg/stockfish.js.
Меняя файлы, обнови размеры в реестре сборок `src/features/engine/constants.ts`.
