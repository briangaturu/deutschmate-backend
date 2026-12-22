import type { CefrLevel } from '../utils/types.js';

declare global {
  namespace Express {
    interface Request {
      user?: {
        id: string;
        email: string;
        fullName: string;
        currentLevel?: CefrLevel;
      };
    }
  }
}

export {};
