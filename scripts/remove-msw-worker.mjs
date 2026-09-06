
import { existsSync, rmSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const target = resolve(root, 'dist/mockServiceWorker.js');

if (existsSync(target)) {
  rmSync(target);
  console.log(`[build] удалён worker моков: ${target}`);
} else {
  console.log('[build] mockServiceWorker.js в dist не найден — пропускаю');
}
