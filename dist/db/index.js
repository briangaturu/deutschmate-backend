"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.db = exports.pool = void 0;
exports.checkDatabaseConnection = checkDatabaseConnection;
const node_postgres_1 = require("drizzle-orm/node-postgres");
const pg_1 = __importDefault(require("pg"));
const env_js_1 = require("../config/env.js");
const index_js_1 = require("./schema/index.js");
const { Pool } = pg_1.default;
exports.pool = new Pool({
    connectionString: env_js_1.env.DATABASE_URL,
    max: 10,
    idleTimeoutMillis: 30_000,
});
exports.db = (0, node_postgres_1.drizzle)(exports.pool, { schema: index_js_1.schema });
async function checkDatabaseConnection() {
    const client = await exports.pool.connect();
    try {
        await client.query('SELECT 1');
        return true;
    }
    finally {
        client.release();
    }
}
//# sourceMappingURL=index.js.map