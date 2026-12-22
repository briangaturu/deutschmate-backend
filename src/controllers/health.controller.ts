import type { Request, Response } from 'express';
import { checkDatabaseConnection } from '../db/index.js';
import { env } from '../config/env.js';

export async function getHealth(_req: Request, res: Response) {
  let database: 'up' | 'down' = 'down';

  try {
    const ok = await checkDatabaseConnection();
    database = ok ? 'up' : 'down';
  } catch {
    database = 'down';
  }

  const healthy = database === 'up';

  res.status(healthy ? 200 : 503).json({
    success: healthy,
    service: 'deutschmate-api',
    status: healthy ? 'ok' : 'degraded',
    timestamp: new Date().toISOString(),
    environment: env.NODE_ENV,
    database,
    version: '0.1.0',
  });
}

export function getRoot(_req: Request, res: Response) {
  res.json({
    success: true,
    message: 'DeutschMate API',
    docs: '/api/health',
    version: '0.1.0',
  });
}
