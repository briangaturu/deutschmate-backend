"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.listLevels = listLevels;
exports.getLearningPaths = getLearningPaths;
exports.getLessonById = getLessonById;
exports.listVocabulary = listVocabulary;
exports.listGrammarTopics = listGrammarTopics;
exports.getGrammarTopic = getGrammarTopic;
exports.listPracticeExercises = listPracticeExercises;
exports.getExerciseForQuiz = getExerciseForQuiz;
exports.listScenarios = listScenarios;
const drizzle_orm_1 = require("drizzle-orm");
const index_js_1 = require("../db/index.js");
const content_js_1 = require("../db/schema/content.js");
const progress_js_1 = require("../db/schema/progress.js");
const ApiError_js_1 = require("../utils/ApiError.js");
async function listLevels() {
    return index_js_1.db.select().from(content_js_1.languageLevels).orderBy((0, drizzle_orm_1.asc)(content_js_1.languageLevels.sortOrder));
}
async function getLearningPaths(userId) {
    const levels = await listLevels();
    const allCourses = await index_js_1.db.select().from(content_js_1.courses).orderBy((0, drizzle_orm_1.asc)(content_js_1.courses.sortOrder));
    const allModules = await index_js_1.db.select().from(content_js_1.modules).orderBy((0, drizzle_orm_1.asc)(content_js_1.modules.sortOrder));
    const allLessons = await index_js_1.db.select().from(content_js_1.lessons).orderBy((0, drizzle_orm_1.asc)(content_js_1.lessons.sortOrder));
    let completedLessonIds = new Set();
    if (userId) {
        const progress = await index_js_1.db
            .select({ lessonId: progress_js_1.lessonProgress.lessonId, completed: progress_js_1.lessonProgress.completed })
            .from(progress_js_1.lessonProgress)
            .where((0, drizzle_orm_1.and)((0, drizzle_orm_1.eq)(progress_js_1.lessonProgress.userId, userId), (0, drizzle_orm_1.eq)(progress_js_1.lessonProgress.completed, 1)));
        completedLessonIds = new Set(progress.map((p) => p.lessonId));
    }
    const levelOrder = levels.map((l) => l.code);
    let previousLevelUnlocked = true;
    return levels.map((level) => {
        const levelCourses = allCourses.filter((c) => c.levelId === level.id);
        const publishedLessons = allLessons.filter((lesson) => {
            const mod = allModules.find((m) => m.id === lesson.moduleId);
            const course = allCourses.find((c) => c.id === mod?.courseId);
            return course?.levelId === level.id && lesson.status === 'published';
        });
        const completedCount = publishedLessons.filter((l) => completedLessonIds.has(l.id)).length;
        const unlocked = previousLevelUnlocked;
        const fullyComplete = publishedLessons.length > 0 && completedCount === publishedLessons.length;
        previousLevelUnlocked = unlocked && (publishedLessons.length === 0 || fullyComplete);
        return {
            ...level,
            unlocked,
            progress: {
                completedLessons: completedCount,
                totalPublishedLessons: publishedLessons.length,
            },
            courses: levelCourses.map((course) => {
                const courseModules = allModules.filter((m) => m.courseId === course.id);
                return {
                    ...course,
                    modules: courseModules.map((mod) => ({
                        ...mod,
                        lessons: allLessons
                            .filter((l) => l.moduleId === mod.id)
                            .map((lesson) => ({
                            ...lesson,
                            completed: completedLessonIds.has(lesson.id),
                        })),
                    })),
                };
            }),
            nextUnlockHint: !unlocked && levelOrder.indexOf(level.code) > 0
                ? `Complete published lessons in ${levelOrder[levelOrder.indexOf(level.code) - 1]} to unlock`
                : null,
        };
    });
}
async function getLessonById(lessonId) {
    const [lesson] = await index_js_1.db.select().from(content_js_1.lessons).where((0, drizzle_orm_1.eq)(content_js_1.lessons.id, lessonId)).limit(1);
    if (!lesson)
        throw new ApiError_js_1.ApiError(404, 'Lesson not found');
    const [content] = await index_js_1.db
        .select()
        .from(content_js_1.lessonContent)
        .where((0, drizzle_orm_1.eq)(content_js_1.lessonContent.lessonId, lessonId))
        .limit(1);
    const words = await index_js_1.db.select().from(content_js_1.vocabulary).where((0, drizzle_orm_1.eq)(content_js_1.vocabulary.lessonId, lessonId));
    const lessonExercises = await index_js_1.db
        .select()
        .from(content_js_1.exercises)
        .where((0, drizzle_orm_1.eq)(content_js_1.exercises.lessonId, lessonId))
        .orderBy((0, drizzle_orm_1.asc)(content_js_1.exercises.sortOrder));
    const exerciseIds = lessonExercises.map((e) => e.id);
    const exerciseQuestions = exerciseIds.length > 0
        ? await index_js_1.db
            .select()
            .from(content_js_1.questions)
            .where((0, drizzle_orm_1.inArray)(content_js_1.questions.exerciseId, exerciseIds))
            .orderBy((0, drizzle_orm_1.asc)(content_js_1.questions.sortOrder))
        : [];
    const siblings = await index_js_1.db
        .select()
        .from(content_js_1.lessons)
        .where((0, drizzle_orm_1.eq)(content_js_1.lessons.moduleId, lesson.moduleId))
        .orderBy((0, drizzle_orm_1.asc)(content_js_1.lessons.sortOrder));
    const index = siblings.findIndex((l) => l.id === lesson.id);
    const previous = index > 0 ? siblings[index - 1] : null;
    const next = index < siblings.length - 1 ? siblings[index + 1] : null;
    return {
        ...lesson,
        content: content ?? null,
        vocabulary: words,
        exercises: lessonExercises.map((exercise) => ({
            ...exercise,
            questions: exerciseQuestions.filter((q) => q.exerciseId === exercise.id),
        })),
        navigation: {
            previous: previous ? { id: previous.id, title: previous.title, slug: previous.slug } : null,
            next: next ? { id: next.id, title: next.title, slug: next.slug } : null,
        },
    };
}
async function listVocabulary(filters) {
    const levels = await listLevels();
    const level = filters.levelCode
        ? levels.find((l) => l.code === filters.levelCode)
        : undefined;
    const rows = await index_js_1.db.select().from(content_js_1.vocabulary).orderBy((0, drizzle_orm_1.asc)(content_js_1.vocabulary.german));
    return rows.filter((row) => {
        if (filters.lessonId && row.lessonId !== filters.lessonId)
            return false;
        if (level && row.levelId !== level.id)
            return false;
        return true;
    });
}
async function listGrammarTopics(levelCode) {
    const rows = await index_js_1.db
        .select()
        .from(content_js_1.grammarTopics)
        .where((0, drizzle_orm_1.eq)(content_js_1.grammarTopics.status, 'published'))
        .orderBy((0, drizzle_orm_1.asc)(content_js_1.grammarTopics.sortOrder));
    return levelCode ? rows.filter((r) => r.levelCode === levelCode) : rows;
}
async function getGrammarTopic(slug) {
    const [topic] = await index_js_1.db
        .select()
        .from(content_js_1.grammarTopics)
        .where((0, drizzle_orm_1.eq)(content_js_1.grammarTopics.slug, slug))
        .limit(1);
    if (!topic)
        throw new ApiError_js_1.ApiError(404, 'Grammar topic not found');
    return topic;
}
async function listPracticeExercises(filters) {
    const rows = await index_js_1.db
        .select()
        .from(content_js_1.exercises)
        .where((0, drizzle_orm_1.eq)(content_js_1.exercises.status, 'published'))
        .orderBy((0, drizzle_orm_1.asc)(content_js_1.exercises.sortOrder));
    const filtered = rows.filter((row) => {
        if (filters.type && row.type !== filters.type)
            return false;
        if (filters.levelCode && row.levelCode !== filters.levelCode)
            return false;
        return true;
    });
    const ids = filtered.map((e) => e.id);
    const qs = ids.length > 0
        ? await index_js_1.db.select().from(content_js_1.questions).where((0, drizzle_orm_1.inArray)(content_js_1.questions.exerciseId, ids))
        : [];
    return filtered.map((exercise) => ({
        ...exercise,
        questions: qs
            .filter((q) => q.exerciseId === exercise.id)
            .map(({ correctAnswer: _correctAnswer, ...rest }) => rest),
    }));
}
async function getExerciseForQuiz(exerciseId) {
    const [exercise] = await index_js_1.db
        .select()
        .from(content_js_1.exercises)
        .where((0, drizzle_orm_1.eq)(content_js_1.exercises.id, exerciseId))
        .limit(1);
    if (!exercise)
        throw new ApiError_js_1.ApiError(404, 'Exercise not found');
    const qs = await index_js_1.db
        .select()
        .from(content_js_1.questions)
        .where((0, drizzle_orm_1.eq)(content_js_1.questions.exerciseId, exerciseId))
        .orderBy((0, drizzle_orm_1.asc)(content_js_1.questions.sortOrder));
    return {
        ...exercise,
        questions: qs.map(({ correctAnswer: _c, explanation: _e, ...rest }) => rest),
    };
}
async function listScenarios() {
    return index_js_1.db
        .select()
        .from(content_js_1.conversationScenarios)
        .where((0, drizzle_orm_1.eq)(content_js_1.conversationScenarios.isActive, true))
        .orderBy((0, drizzle_orm_1.asc)(content_js_1.conversationScenarios.title));
}
//# sourceMappingURL=content.service.js.map