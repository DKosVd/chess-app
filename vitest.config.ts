import { fileURLToPath, URL } from 'node:url';
import { configDefaults, defineConfig } from 'vitest/config';




const COVERED_CORES = [
  'src/features/analysis/utils/analysis-settings.ts',
  'src/features/analysis/constants.ts',
  'src/features/analysis/utils/eval-cache.ts',
  'src/features/auth/hooks/auth-store.ts',
  'src/features/board/utils/board-marks.ts',
  'src/features/board/utils/board-size.ts',
  'src/features/board/utils/move-list-scroll.ts',
  'src/features/board/utils/move-notation.ts',
  'src/features/board/utils/move-list-view.ts',
  'src/features/board/utils/solution.ts',
  'src/features/board/hooks/sound-store.ts',
  'src/features/board/utils/sound.ts',
  'src/features/board-prefs/utils/appearance.ts',
  'src/features/catalog/utils/cover-source.ts',
  'src/features/catalog/utils/course-line.ts',
  'src/features/catalog/utils/tree-line.ts',
  'src/features/drills/utils/eval.ts',
  'src/features/drills/utils/eval-label.ts',
  'src/features/drills/utils/eco-suggestions.ts',
  'src/features/drills/utils/guess-rating.ts',
  'src/features/drills/utils/guess-verdict.ts',
  'src/features/drills/utils/verdict.ts',
  'src/features/editor/utils/setup-history.ts',
  'src/features/editor/utils/editor-link.ts',
  'src/features/editor/utils/palette-drag.ts',
  'src/features/engine/utils/engine-build.ts',
  'src/features/engine/utils/engine-choice.ts',
  'src/features/engine/utils/policy.ts',
  'src/features/engine/utils/uci.ts',
  'src/features/engine/hooks/use-engine-analysis.ts',
  'src/features/game-review/utils/review-game.ts',
  'src/features/game-review/constants.ts',
  'src/features/game-review/utils/classification.ts',
  'src/features/game-review/utils/label-counts.ts',
  'src/features/game-review/utils/tactics.ts',
  'src/features/game-review/utils/accuracy.ts',
  'src/features/game-review/utils/hints.ts',
  'src/features/game-review/utils/depth.ts',
  'src/features/game-review/utils/classify-game.ts',
  'src/features/game-review/utils/fill.ts',
  'src/features/plan/utils/plan-counts.ts',
  'src/features/plan/utils/task-outcome.ts',
  'src/features/plan/utils/plan-complete.ts',
  'src/features/plan/utils/budget-label.ts',
  'src/features/playground/utils/boss-move.ts',
  'src/features/playground/utils/boss-profile.ts',
  'src/features/playground/utils/fight-record.ts',
  'src/features/playground/hooks/fight-store.ts',
  'src/features/playground/utils/outcome.ts',
  'src/features/profile/constants.ts',
  'src/features/profile/hooks/profile-store.ts',
  'src/features/puzzles/utils/puzzle-ratings.ts',
  'src/features/puzzles/utils/suggestions.ts',
  'src/features/review/utils/review-badge.ts',
  'src/features/session/utils/position-meta.ts',
  'src/features/shell/utils/sidebar-mode.ts',
  'src/features/stats/utils/chart-geometry.ts',
  'src/features/stats/utils/radar-geometry.ts',
  'src/features/stats/components/rating-chart.tsx',
  'src/features/stats/utils/stats-utils.ts',
  'src/features/stats/utils/weekly-metrics.ts',
  'src/features/theme/utils/theme-mode.ts',
  'src/features/video/hooks/use-media-refresh.ts',
  'src/features/video/utils/video-source.ts',
  'src/lib/api.ts',
  'src/lib/eval-score.ts',
  'src/lib/format-date.ts',
  'src/lib/rating-delta.ts',
  'src/lib/today-iso.ts',
  'src/lib/format-eval.ts',
  'src/lib/media-url.ts',
  'src/lib/move-quality.ts',
  'src/lib/move-tree.ts',
  'src/lib/pgn.ts',
  'src/lib/plural.ts',
  'src/lib/share-link.ts',
  'src/lib/attacks.ts',
  'src/lib/board-setup.ts',
  'src/lib/position-check.ts',
];



export default defineConfig({
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  test: {
    projects: [
      {
        extends: true,
        test: {
          name: 'unit',
          environment: 'node',
          include: ['src/**/*.test.ts'],
          exclude: [...configDefaults.exclude, 'src/**/*.integration.test.ts'],
        },
      },
      {
        extends: true,
        test: {
          name: 'dom',
          environment: 'jsdom',
          setupFiles: ['./src/test/setup-tests.ts'],
          include: ['src/**/*.test.tsx', 'src/**/*.integration.test.ts'],
          
          testTimeout: 15_000,
        },
      },
    ],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'html'],
      
      include: COVERED_CORES,
      
      thresholds: { perFile: true, lines: 100, functions: 100, branches: 100, statements: 100 },
    },
  },
});
