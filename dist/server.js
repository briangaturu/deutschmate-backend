"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const app_js_1 = require("./app.js");
const env_js_1 = require("./config/env.js");
const index_js_1 = require("./db/index.js");
async function bootstrap() {
    const app = (0, app_js_1.createApp)();
    try {
        await (0, index_js_1.checkDatabaseConnection)();
        console.log('PostgreSQL connection established');
    }
    catch (error) {
        console.warn('PostgreSQL is not reachable yet. The API will start, but /api/health will report degraded until DATABASE_URL is valid.');
        if (env_js_1.env.NODE_ENV === 'development') {
            console.warn(error instanceof Error ? error.message : error);
        }
    }
    const server = app.listen(env_js_1.env.PORT, () => {
        console.log(`DeutschMate API listening on http://localhost:${env_js_1.env.PORT}`);
        console.log(`Health check: http://localhost:${env_js_1.env.PORT}/api/health`);
    });
    const shutdown = async (signal) => {
        console.log(`\n${signal} received. Shutting down gracefully...`);
        server.close(async () => {
            await index_js_1.pool.end();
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
//# sourceMappingURL=server.js.map