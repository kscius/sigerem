import { execSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export default async function globalSetup(): Promise<void> {
  const apiDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../api');
  const databaseUrl =
    process.env.DATABASE_URL ??
    'postgresql://sigerem:sigerem_password@localhost:5434/sigerem_db';

  try {
    execSync('pnpm prisma:seed', {
      cwd: apiDir,
      env: { ...process.env, DATABASE_URL: databaseUrl },
      stdio: 'pipe',
    });
  } catch {
    // Seed is best-effort; tests skip when API is down.
  }
}
