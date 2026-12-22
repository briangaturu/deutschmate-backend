"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const auth_routes_js_1 = __importDefault(require("./auth.routes.js"));
const health_routes_js_1 = __importDefault(require("./health.routes.js"));
const profile_routes_js_1 = __importDefault(require("./profile.routes.js"));
const content_routes_js_1 = __importDefault(require("./content.routes.js"));
const progress_routes_js_1 = __importDefault(require("./progress.routes.js"));
const ai_routes_js_1 = __importDefault(require("./ai.routes.js"));
const router = (0, express_1.Router)();
router.use('/', health_routes_js_1.default);
router.use('/auth', auth_routes_js_1.default);
router.use('/profile', profile_routes_js_1.default);
router.use('/', content_routes_js_1.default);
router.use('/progress', progress_routes_js_1.default);
router.use('/ai', ai_routes_js_1.default);
exports.default = router;
//# sourceMappingURL=index.js.map