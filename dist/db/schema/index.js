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
var __exportStar = (this && this.__exportStar) || function(m, exports) {
    for (var p in m) if (p !== "default" && !Object.prototype.hasOwnProperty.call(exports, p)) __createBinding(exports, m, p);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.schema = void 0;
__exportStar(require("./enums.js"), exports);
__exportStar(require("./users.js"), exports);
__exportStar(require("./profiles.js"), exports);
__exportStar(require("./content.js"), exports);
__exportStar(require("./progress.js"), exports);
__exportStar(require("./conversations.js"), exports);
const conversations_js_1 = require("./conversations.js");
const content_js_1 = require("./content.js");
const profiles_js_1 = require("./profiles.js");
const progress_js_1 = require("./progress.js");
const users_js_1 = require("./users.js");
exports.schema = {
    users: users_js_1.users,
    refreshTokens: users_js_1.refreshTokens,
    learnerProfiles: profiles_js_1.learnerProfiles,
    languageLevels: content_js_1.languageLevels,
    courses: content_js_1.courses,
    modules: content_js_1.modules,
    lessons: content_js_1.lessons,
    lessonContent: content_js_1.lessonContent,
    vocabulary: content_js_1.vocabulary,
    grammarTopics: content_js_1.grammarTopics,
    exercises: content_js_1.exercises,
    questions: content_js_1.questions,
    conversationScenarios: content_js_1.conversationScenarios,
    lessonProgress: progress_js_1.lessonProgress,
    vocabularyProgress: progress_js_1.vocabularyProgress,
    quizAttempts: progress_js_1.quizAttempts,
    learningStreaks: progress_js_1.learningStreaks,
    dailyGoals: progress_js_1.dailyGoals,
    learningActivity: progress_js_1.learningActivity,
    conversationSessions: conversations_js_1.conversationSessions,
    conversationMessages: conversations_js_1.conversationMessages,
};
//# sourceMappingURL=index.js.map