/**
 * Runs migrations + seed once, then starts Turbo dev (web + api).
 * Keeps API `tsx watch` restarts fast (no migrate/seed on every file save).
 */
import { execSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { setTimeout as delay } from 'node:timers/promises';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const API_ROOT = join(ROOT, 'apps/api');

const RETRIES = 10;
const RETRY_MS = 2000;

process.env.DATABASE_URL ??=
  'postgresql://postgres:postgres@localhost:5432/landing_builder?schema=public';

async function main(): Promise<void> {
  if (process.env.SKIP_DB_BOOTSTRAP !== '1') {
    let lastErr: unknown;
    for (let attempt = 0; attempt < RETRIES; attempt++) {
      try {
        execSync('bun run db:migrate', { cwd: API_ROOT, stdio: 'inherit', env: process.env });
        execSync('bun run db:seed', { cwd: API_ROOT, stdio: 'inherit', env: process.env });
        lastErr = undefined;
        break;
      } catch (err) {
        lastErr = err;
        if (attempt === RETRIES - 1) {
          throw lastErr;
        }
        await delay(RETRY_MS);
      }
    }
  }

  execSync('turbo run dev', { cwd: ROOT, stdio: 'inherit', env: process.env });
}

void main();
