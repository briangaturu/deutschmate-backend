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
const progressService = __importStar(require("../services/progress.service.js"));
const router = (0, express_1.Router)();
router.use(auth_js_1.requireAuth);
const param = (value) => Array.isArray(value) ? value[0] : value;
router.get('/dashboard', (0, asyncHandler_js_1.asyncHandler)(async (req, res) => {
    res.json({ success: true, data: await progressService.getDashboard(req.user.id) });
}));
router.get('/analytics', (0, asyncHandler_js_1.asyncHandler)(async (req, res) => {
    res.json({ success: true, data: await progressService.getAnalytics(req.user.id) });
}));
router.post('/lessons/:lessonId/complete', (0, validate_js_1.validate)(zod_1.z.object({ scorePercent: zod_1.z.number().min(0).max(100).optional(), timeSpentSeconds: zod_1.z.number().int().min(0).optional() })), (0, asyncHandler_js_1.asyncHandler)(async (req, res) => {
    res.json({
        success: true,
        data: await progressService.completeLesson(req.user.id, param(req.params.lessonId), req.body),
    });
}));
router.post('/quizzes/:exerciseId/submit', (0, validate_js_1.validate)(zod_1.z.object({ answers: zod_1.z.array(zod_1.z.object({ questionId: zod_1.z.string(), answer: zod_1.z.string() })) })), (0, asyncHandler_js_1.asyncHandler)(async (req, res) => {
    res.json({
        success: true,
        data: await progressService.submitQuiz(req.user.id, param(req.params.exerciseId), req.body.answers),
    });
}));
router.post('/vocabulary/:vocabularyId/review', (0, validate_js_1.validate)(zod_1.z.object({ remembered: zod_1.z.boolean() })), (0, asyncHandler_js_1.asyncHandler)(async (req, res) => {
    res.json({
        success: true,
        data: await progressService.reviewVocabulary(req.user.id, param(req.params.vocabularyId), req.body.remembered),
    });
}));
exports.default = router;
//# sourceMappingURL=progress.routes.js.map