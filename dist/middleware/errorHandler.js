"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.notFoundHandler = notFoundHandler;
exports.errorHandler = errorHandler;
const zod_1 = require("zod");
const env_js_1 = require("../config/env.js");
const ApiError_js_1 = require("../utils/ApiError.js");
function notFoundHandler(_req, _res, next) {
    next(new ApiError_js_1.ApiError(404, 'Route not found'));
}
function errorHandler(err, _req, res, _next) {
    if (err instanceof zod_1.ZodError) {
        return res.status(400).json({
            success: false,
            message: 'Validation failed',
            errors: err.flatten(),
        });
    }
    if (err instanceof ApiError_js_1.ApiError) {
        return res.status(err.statusCode).json({
            success: false,
            message: err.message,
            ...(err.details !== undefined ? { details: err.details } : {}),
        });
    }
    console.error('[error]', err);
    return res.status(500).json({
        success: false,
        message: env_js_1.env.NODE_ENV === 'production' ? 'Internal server error' : String(err),
    });
}
//# sourceMappingURL=errorHandler.js.map