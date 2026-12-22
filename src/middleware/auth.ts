import type { NextFunction, Request, Response } from 'express';
import { eq } from 'drizzle-orm';
import { db } from '../db/index.js';
import { learnerProfiles } from '../db/schema/profiles.js';
import { users } from '../db/schema/users.js';
import { ApiError } from '../utils/ApiError.js';
import { verifyAccessToken } from '../utils/jwt.js';

export async function requireAuth(req: Request, _res: Response, next: NextFunction) {
  try {
    const header = req.headers.authorization;
    if (!header?.startsWith('Bearer ')) {
      throw new ApiError(401, 'Authentication required');
    }

    const token = header.slice('Bearer '.length).trim();
    const payload = verifyAccessToken(token);

    const [user] = await db
      .select({
        id: users.id,
        email: users.email,
        fullName: users.fullName,
      })
      .from(users)
      .where(eq(users.id, payload.sub))
      .limit(1);

    if (!user) {
      throw new ApiError(401, 'Invalid authentication token');
    }

    const [profile] = await db
      .select({ currentLevel: learnerProfiles.currentLevel })
      .from(learnerProfiles)
      .where(eq(learnerProfiles.userId, user.id))
      .limit(1);

    req.user = {
      id: user.id,
      email: user.email,
      fullName: user.fullName,
      currentLevel: profile?.currentLevel,
    };

    next();
  } catch (error) {
    if (error instanceof ApiError) {
      return next(error);
    }
    return next(new ApiError(401, 'Invalid or expired token'));
  }
}

export function requireSelf(paramName = 'userId') {
  return (req: Request, _res: Response, next: NextFunction) => {
    const targetId = req.params[paramName];
    if (!req.user || !targetId || req.user.id !== targetId) {
      return next(new ApiError(403, 'You cannot access another learner\'s records'));
    }
    return next();
  };
}
