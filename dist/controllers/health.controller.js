"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getHealth = getHealth;
exports.getRoot = getRoot;
const index_js_1 = require("../db/index.js");
const env_js_1 = require("../config/env.js");
async function getHealth(_req, res) {
    let database = 'down';
    try {
        const ok = await (0, index_js_1.checkDatabaseConnection)();
        database = ok ? 'up' : 'down';
    }
    catch {
        database = 'down';
    }
    const healthy = database === 'up';
    res.status(healthy ? 200 : 503).json({
        success: healthy,
        service: 'deutschmate-api',
        status: healthy ? 'ok' : 'degraded',
        timestamp: new Date().toISOString(),
        environment: env_js_1.env.NODE_ENV,
        database,
        version: '0.1.0',
    });
}
function getRoot(_req, res) {
    res.json({
        success: true,
        message: 'DeutschMate API',
        docs: '/api/health',
        version: '0.1.0',
    });
}
//# sourceMappingURL=health.controller.js.map