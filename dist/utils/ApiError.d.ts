export declare class ApiError extends Error {
    readonly statusCode: number;
    readonly isOperational: boolean;
    readonly details?: unknown;
    constructor(statusCode: number, message: string, details?: unknown, isOperational?: boolean);
}
//# sourceMappingURL=ApiError.d.ts.map