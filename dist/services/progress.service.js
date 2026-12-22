"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.recordActivity = recordActivity;
exports.completeLesson = completeLesson;
exports.submitQuiz = submitQuiz;
exports.reviewVocabulary = reviewVocabulary;
exports.getDashboard = getDashboard;
exports.getAnalytics = getAnalytics;
const drizzle_orm_1 = require("drizzle-orm");
const index_js_1 = require("../db/index.js");
const content_js_1 = require("../db/schema/content.js");
const progress_js_1 = require("../db/schema/progress.js");
const profiles_js_1 = require("../db/schema/profiles.js");
const ApiError_js_1 = require("../utils/ApiError.js");
function todayIsoDate() {
    return new Date().toISOString().slice(0, 10);
}
async function recordActivity(userId, activityType, title, metadata = {}, minutes = 5) {
    await index_js_1.db.insert(progress_js_1.learningActivity).values({
        userId,
        activityType,
        title,
        metadata,
    });
    const today = todayIsoDate();
    const [profile] = await index_js_1.db
        .select()
        .from(profiles_js_1.learnerProfiles)
        .where((0, drizzle_orm_1.eq)(profiles_js_1.learnerProfiles.userId, userId))
        .limit(1);
    const [existingGoal] = await index_js_1.db
        .select()
        .from(progress_js_1.dailyGoals)
        .where((0, drizzle_orm_1.and)((0, drizzle_orm_1.eq)(progress_js_1.dailyGoals.userId, userId), (0, drizzle_orm_1.eq)(progress_js_1.dailyGoals.goalDate, today)))
        .limit(1);
    if (existingGoal) {
        await index_js_1.db
            .update(progress_js_1.dailyGoals)
            .set({
            minutesCompleted: existingGoal.minutesCompleted + minutes,
            lessonsCompleted: activityType === 'lesson_completed'
                ? existingGoal.lessonsCompleted + 1
                : existingGoal.lessonsCompleted,
            updatedAt: new Date(),
        })
            .where((0, drizzle_orm_1.eq)(progress_js_1.dailyGoals.id, existingGoal.id));
    }
    else {
        await index_js_1.db.insert(progress_js_1.dailyGoals).values({
            userId,
            goalDate: today,
            targetMinutes: profile?.dailyGoalMinutes ?? 15,
            minutesCompleted: minutes,
            lessonsCompleted: activityType === 'lesson_completed' ? 1 : 0,
        });
    }
    const [streak] = await index_js_1.db
        .select()
        .from(progress_js_1.learningStreaks)
        .where((0, drizzle_orm_1.eq)(progress_js_1.learningStreaks.userId, userId))
        .limit(1);
    if (streak) {
        const last = streak.lastActivityDate;
        const yesterday = new Date();
        yesterday.setUTCDate(yesterday.getUTCDate() - 1);
        const yesterdayIso = yesterday.toISOString().slice(0, 10);
        let currentStreak = streak.currentStreak;
        if (last === today) {
            // already counted today
        }
        else if (last === yesterdayIso) {
            currentStreak += 1;
        }
        else {
            currentStreak = 1;
        }
        await index_js_1.db
            .update(progress_js_1.learningStreaks)
            .set({
            currentStreak,
            longestStreak: Math.max(streak.longestStreak, currentStreak),
            lastActivityDate: today,
            updatedAt: new Date(),
        })
            .where((0, drizzle_orm_1.eq)(progress_js_1.learningStreaks.userId, userId));
    }
}
async function completeLesson(userId, lessonId, input) {
    const [lesson] = await index_js_1.db.select().from(content_js_1.lessons).where((0, drizzle_orm_1.eq)(content_js_1.lessons.id, lessonId)).limit(1);
    if (!lesson)
        throw new ApiError_js_1.ApiError(404, 'Lesson not found');
    const [existing] = await index_js_1.db
        .select()
        .from(progress_js_1.lessonProgress)
        .where((0, drizzle_orm_1.and)((0, drizzle_orm_1.eq)(progress_js_1.lessonProgress.userId, userId), (0, drizzle_orm_1.eq)(progress_js_1.lessonProgress.lessonId, lessonId)))
        .limit(1);
    if (existing) {
        await index_js_1.db
            .update(progress_js_1.lessonProgress)
            .set({
            completed: 1,
            scorePercent: input.scorePercent?.toFixed(2) ?? existing.scorePercent,
            timeSpentSeconds: input.timeSpentSeconds ?? existing.timeSpentSeconds,
            completedAt: existing.completedAt ?? new Date(),
            lastAccessedAt: new Date(),
            updatedAt: new Date(),
        })
            .where((0, drizzle_orm_1.eq)(progress_js_1.lessonProgress.id, existing.id));
    }
    else {
        await index_js_1.db.insert(progress_js_1.lessonProgress).values({
            userId,
            lessonId,
            completed: 1,
            scorePercent: input.scorePercent?.toFixed(2),
            timeSpentSeconds: input.timeSpentSeconds ?? 0,
            completedAt: new Date(),
        });
    }
    await recordActivity(userId, 'lesson_completed', `Completed: ${lesson.title}`, { lessonId }, 10);
    return { completed: true, lessonId };
}
async function submitQuiz(userId, exerciseId, answers) {
    const [exercise] = await index_js_1.db
        .select()
        .from(content_js_1.exercises)
        .where((0, drizzle_orm_1.eq)(content_js_1.exercises.id, exerciseId))
        .limit(1);
    if (!exercise)
        throw new ApiError_js_1.ApiError(404, 'Exercise not found');
    const qs = await index_js_1.db.select().from(content_js_1.questions).where((0, drizzle_orm_1.eq)(content_js_1.questions.exerciseId, exerciseId));
    const graded = qs.map((q) => {
        const given = answers.find((a) => a.questionId === q.id)?.answer?.trim() ?? '';
        const correct = given.localeCompare(q.correctAnswer.trim(), undefined, { sensitivity: 'accent' }) === 0;
        return {
            questionId: q.id,
            answer: given,
            correct,
            correctAnswer: q.correctAnswer,
            explanation: q.explanation,
        };
    });
    const score = graded.filter((g) => g.correct).length;
    const maxScore = graded.length;
    const [attempt] = await index_js_1.db
        .insert(progress_js_1.quizAttempts)
        .values({
        userId,
        exerciseId,
        score,
        maxScore,
        answers: graded.map(({ questionId, answer, correct }) => ({ questionId, answer, correct })),
    })
        .returning();
    await recordActivity(userId, 'quiz_completed', `Quiz: ${exercise.title}`, { exerciseId, score, maxScore }, 8);
    return {
        attemptId: attempt.id,
        score,
        maxScore,
        percent: maxScore === 0 ? 0 : Math.round((score / maxScore) * 100),
        results: graded,
    };
}
async function reviewVocabulary(userId, vocabularyId, remembered) {
    const [word] = await index_js_1.db.select().from(content_js_1.vocabulary).where((0, drizzle_orm_1.eq)(content_js_1.vocabulary.id, vocabularyId)).limit(1);
    if (!word)
        throw new ApiError_js_1.ApiError(404, 'Vocabulary item not found');
    const [existing] = await index_js_1.db
        .select()
        .from(progress_js_1.vocabularyProgress)
        .where((0, drizzle_orm_1.and)((0, drizzle_orm_1.eq)(progress_js_1.vocabularyProgress.userId, userId), (0, drizzle_orm_1.eq)(progress_js_1.vocabularyProgress.vocabularyId, vocabularyId)))
        .limit(1);
    const now = new Date();
    const next = new Date(now);
    let status = remembered ? 'review' : 'learning';
    let intervalDays = remembered ? 1 : 0;
    let repetitions = remembered ? 1 : 0;
    if (existing && remembered) {
        repetitions = existing.repetitions + 1;
        intervalDays = Math.min(30, Math.max(1, existing.intervalDays * 2 || 1));
        if (repetitions >= 5)
            status = 'mastered';
    }
    next.setUTCDate(next.getUTCDate() + intervalDays);
    if (existing) {
        await index_js_1.db
            .update(progress_js_1.vocabularyProgress)
            .set({
            status,
            intervalDays,
            repetitions,
            nextReviewAt: next,
            lastReviewedAt: now,
            updatedAt: now,
        })
            .where((0, drizzle_orm_1.eq)(progress_js_1.vocabularyProgress.id, existing.id));
    }
    else {
        await index_js_1.db.insert(progress_js_1.vocabularyProgress).values({
            userId,
            vocabularyId,
            status,
            intervalDays,
            repetitions,
            nextReviewAt: next,
            lastReviewedAt: now,
        });
    }
    await recordActivity(userId, 'vocabulary_review', `Reviewed: ${word.german}`, { vocabularyId }, 2);
    return { vocabularyId, status, nextReviewAt: next };
}
async function getDashboard(userId) {
    const [profile] = await index_js_1.db
        .select()
        .from(profiles_js_1.learnerProfiles)
        .where((0, drizzle_orm_1.eq)(profiles_js_1.learnerProfiles.userId, userId))
        .limit(1);
    const [streak] = await index_js_1.db
        .select()
        .from(progress_js_1.learningStreaks)
        .where((0, drizzle_orm_1.eq)(progress_js_1.learningStreaks.userId, userId))
        .limit(1);
    const [todayGoal] = await index_js_1.db
        .select()
        .from(progress_js_1.dailyGoals)
        .where((0, drizzle_orm_1.and)((0, drizzle_orm_1.eq)(progress_js_1.dailyGoals.userId, userId), (0, drizzle_orm_1.eq)(progress_js_1.dailyGoals.goalDate, todayIsoDate())))
        .limit(1);
    const completedLessons = await index_js_1.db
        .select({ count: (0, drizzle_orm_1.sql) `count(*)::int` })
        .from(progress_js_1.lessonProgress)
        .where((0, drizzle_orm_1.and)((0, drizzle_orm_1.eq)(progress_js_1.lessonProgress.userId, userId), (0, drizzle_orm_1.eq)(progress_js_1.lessonProgress.completed, 1)));
    const vocabLearned = await index_js_1.db
        .select({ count: (0, drizzle_orm_1.sql) `count(*)::int` })
        .from(progress_js_1.vocabularyProgress)
        .where((0, drizzle_orm_1.eq)(progress_js_1.vocabularyProgress.userId, userId));
    const recent = await index_js_1.db
        .select()
        .from(progress_js_1.learningActivity)
        .where((0, drizzle_orm_1.eq)(progress_js_1.learningActivity.userId, userId))
        .orderBy((0, drizzle_orm_1.desc)(progress_js_1.learningActivity.createdAt))
        .limit(8);
    const dueVocab = await index_js_1.db
        .select({
        id: content_js_1.vocabulary.id,
        german: content_js_1.vocabulary.german,
        english: content_js_1.vocabulary.english,
        gender: content_js_1.vocabulary.gender,
        nextReviewAt: progress_js_1.vocabularyProgress.nextReviewAt,
    })
        .from(progress_js_1.vocabularyProgress)
        .innerJoin(content_js_1.vocabulary, (0, drizzle_orm_1.eq)(content_js_1.vocabulary.id, progress_js_1.vocabularyProgress.vocabularyId))
        .where((0, drizzle_orm_1.eq)(progress_js_1.vocabularyProgress.userId, userId))
        .orderBy(progress_js_1.vocabularyProgress.nextReviewAt)
        .limit(5);
    const recommended = await index_js_1.db
        .select()
        .from(content_js_1.lessons)
        .where((0, drizzle_orm_1.eq)(content_js_1.lessons.status, 'published'))
        .orderBy(content_js_1.lessons.sortOrder)
        .limit(5);
    return {
        profile,
        streak: streak ?? { currentStreak: 0, longestStreak: 0 },
        dailyGoal: todayGoal ?? {
            targetMinutes: profile?.dailyGoalMinutes ?? 15,
            minutesCompleted: 0,
            lessonsCompleted: 0,
            goalDate: todayIsoDate(),
        },
        stats: {
            lessonsCompleted: completedLessons[0]?.count ?? 0,
            vocabularyLearned: vocabLearned[0]?.count ?? 0,
        },
        recommendedLessons: recommended,
        recentActivity: recent,
        vocabularyDue: dueVocab,
    };
}
async function getAnalytics(userId) {
    const dashboard = await getDashboard(userId);
    const attempts = await index_js_1.db
        .select()
        .from(progress_js_1.quizAttempts)
        .where((0, drizzle_orm_1.eq)(progress_js_1.quizAttempts.userId, userId))
        .orderBy((0, drizzle_orm_1.desc)(progress_js_1.quizAttempts.completedAt))
        .limit(20);
    const avgScore = attempts.length === 0
        ? 0
        : Math.round(attempts.reduce((sum, a) => sum + (a.maxScore ? (a.score / a.maxScore) * 100 : 0), 0) /
            attempts.length);
    const strengths = [];
    const weaknesses = [];
    if (avgScore >= 80)
        strengths.push('Quiz accuracy');
    else
        weaknesses.push('Quiz accuracy');
    if ((dashboard.streak.currentStreak ?? 0) >= 3)
        strengths.push('Consistency');
    else
        weaknesses.push('Daily consistency');
    if ((dashboard.stats.vocabularyLearned ?? 0) >= 10)
        strengths.push('Vocabulary growth');
    else
        weaknesses.push('Vocabulary practice');
    return {
        ...dashboard.stats,
        streak: dashboard.streak,
        averageQuizScore: avgScore,
        recentQuizzes: attempts,
        strengths,
        weaknesses,
        level: dashboard.profile?.currentLevel ?? 'A1',
        timeSpentEstimateMinutes: (dashboard.dailyGoal.minutesCompleted ?? 0) + attempts.length * 5,
    };
}
//# sourceMappingURL=progress.service.js.map