"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const zod_1 = require("zod");
const auth_js_1 = require("../middleware/auth.js");
const validate_js_1 = require("../middleware/validate.js");
const asyncHandler_js_1 = require("../utils/asyncHandler.js");
const tutorService = __importStar(require("../services/ai/tutor.service.js"));
const router = (0, express_1.Router)();
router.use(auth_js_1.requireAuth);
const param = (value) => Array.isArray(value) ? value[0] : value;
router.get('/sessions', (0, asyncHandler_js_1.asyncHandler)(async (req, res) => {
    res.json({ success: true, data: await tutorService.listSessions(req.user.id) });
}));
router.post('/sessions', (0, validate_js_1.validate)(zod_1.z.object({
    title: zod_1.z.string().optional(),
    mode: zod_1.z.enum(['free_chat', 'scenario', 'grammar_help', 'writing_correction']).optional(),
    levelCode: zod_1.z.enum(['A1', 'A2', 'B1', 'B2', 'C1', 'C2']).optional(),
    scenarioId: zod_1.z.string().uuid().optional(),
})), (0, asyncHandler_js_1.asyncHandler)(async (req, res) => {
    res.json({ success: true, data: await tutorService.createSession(req.user.id, req.body) });
}));
router.get('/sessions/:sessionId', (0, asyncHandler_js_1.asyncHandler)(async (req, res) => {
    res.json({ success: true, data: await tutorService.getSession(req.user.id, param(req.params.sessionId)) });
}));
router.post('/sessions/:sessionId/messages', (0, validate_js_1.validate)(zod_1.z.object({ content: zod_1.z.string().trim().min(1).max(4000) })), (0, asyncHandler_js_1.asyncHandler)(async (req, res) => {
    res.json({
        success: true,
        data: await tutorService.sendMessage(req.user.id, param(req.params.sessionId), req.body.content),
    });
}));
router.post('/correct', (0, validate_js_1.validate)(zod_1.z.object({ text: zod_1.z.string().trim().min(1).max(4000), levelCode: zod_1.z.enum(['A1', 'A2', 'B1', 'B2', 'C1', 'C2']).optional() })), (0, asyncHandler_js_1.asyncHandler)(async (req, res) => {
    res.json({ success: true, data: await tutorService.correctWriting(req.user.id, req.body.text, req.body.levelCode) });
}));
router.post('/explain', (0, validate_js_1.validate)(zod_1.z.object({ topic: zod_1.z.string().trim().min(1).max(500), levelCode: zod_1.z.enum(['A1', 'A2', 'B1', 'B2', 'C1', 'C2']).optional() })), (0, asyncHandler_js_1.asyncHandler)(async (req, res) => {
    res.json({ success: true, data: await tutorService.explainGrammar(req.user.id, req.body.topic, req.body.levelCode) });
}));
router.get('/recommendations', (0, asyncHandler_js_1.asyncHandler)(async (req, res) => {
    res.json({ success: true, data: await tutorService.getRecommendations(req.user.id) });
}));
exports.default = router;
//# sourceMappingURL=ai.routes.js.map