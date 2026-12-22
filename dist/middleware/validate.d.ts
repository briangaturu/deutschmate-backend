import type { NextFunction, Request, Response } from 'express';
import type { ZodType } from 'zod';
type RequestPart = 'body' | 'query' | 'params';
export declare function validate(schema: ZodType, part?: RequestPart): (req: Request, _res: Response, next: NextFunction) => void;
export {};
//# sourceMappingURL=validate.d.ts.map