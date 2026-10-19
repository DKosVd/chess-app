import { fileURLToPath, URL } from 'node:url';
import { configDefaults, defineConfig } from 'vitest/config';




const COVERED_CORES = [
  
  'src/lib/attacks.ts',
  'src/lib/board-setup.ts',
  'src/lib/position-check.ts',
  'src/lib/pgn.ts',
  'src/lib/pgn-markup.ts',
  'src/lib/move-tree.ts',
  'src/lib/move-quality.ts',
  
  'src/lib/api.ts',
  'src/lib/share-link.ts',
  
  'src/features/board/utils/solution.ts',
  
  'src/features/drills/utils/eval.ts',
  'src/features/drills/utils/eval-label.ts',
  'src/features/drills/utils/guess-rating.ts',
  'src/features/drills/utils/guess-verdict.ts',
  'src/features/drills/utils/verdict.ts',
  
  'src/features/game-review/utils/classification.ts',
  'src/features/game-review/utils/tactics.ts',
  'src/features/game-review/utils/accuracy.ts',
  'src/features/game-review/utils/review-game.ts',
  
  'src/features/plan/utils/plan-counts.ts',
  'src/features/plan/utils/plan-complete.ts',
  'src/features/plan/utils/task-outcome.ts',
  
  'src/features/engine/utils/policy.ts',
  'src/features/engine/utils/uci.ts',
  
  'src/features/catalog/utils/course-line.ts',
  'src/features/catalog/utils/tree-line.ts',
  
  'src/features/auth/hooks/auth-store.ts',
  'src/features/profile/constants.ts',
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
