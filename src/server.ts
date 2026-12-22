import { createApp } from './app.js';
import { env } from './config/env.js';
import { checkDatabaseConnection, pool } from './db/index.js';

async function bootstrap() {
  const app = createApp();

  try {
    await checkDatabaseConnection();
    console.log('PostgreSQL connection established');
  } catch (error) {
    console.warn(
      'PostgreSQL is not reachable yet. The API will start, but /api/health will report degraded until DATABASE_URL is valid.',
    );
    if (env.NODE_ENV === 'development') {
      console.warn(error instanceof Error ? error.message : error);
    }
  }

  const server = app.listen(env.PORT, () => {
    console.log(`DeutschMate API listening on http://localhost:${env.PORT}`);
    console.log(`Health check: http://localhost:${env.PORT}/api/health`);
  });

  const shutdown = async (signal: string) => {
    console.log(`\n${signal} received. Shutting down gracefully...`);
    server.close(async () => {
      await pool.end();
      process.exit(0);
    });
  };

  process.on('SIGINT', () => void shutdown('SIGINT'));
  process.on('SIGTERM', () => void shutdown('SIGTERM'));
}

bootstrap().catch((error) => {
  console.error('Failed to start DeutschMate API:', error);
  process.exit(1);
});
