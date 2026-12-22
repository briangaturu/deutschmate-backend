import type { NextFunction, Request, Response } from 'express';
export declare function requireAuth(req: Request, _res: Response, next: NextFunction): Promise<void>;
export declare function requireSelf(paramName?: string): (req: Request, _res: Response, next: NextFunction) => void;
//# sourceMappingURL=auth.d.ts.map