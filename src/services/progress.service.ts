import { and, desc, eq, gte, inArray, lte, sql } from 'drizzle-orm';
import { db } from '../db/index.js';
import { exercises, grammarTopics, lessons, questions, vocabulary } from '../db/schema/content.js';
import {
  dailyGoals,
  learningActivity,
  learningStreaks,
  lessonProgress,
  quizAttempts,
  vocabularyProgress,
} from '../db/schema/progress.js';
import { learnerProfiles } from '../db/schema/profiles.js';
import { ApiError } from '../utils/ApiError.js';
import { calculateVocabularyReview } from './spacedRepetition.js';

function todayIsoDate() {
  return new Date().toISOString().slice(0, 10);
}

export async function recordActivity(
  userId: string,
  activityType: string,
  title: string,
  metadata: Record<string, unknown> = {},
  minutes = 5,
) {
  await db.insert(learningActivity).values({
    userId,
    activityType,
    title,
    metadata: { ...metadata, estimatedMinutes: minutes },
  });

  const today = todayIsoDate();
  const [profile] = await db
    .select()
    .from(learnerProfiles)
    .where(eq(learnerProfiles.userId, userId))
    .limit(1);

  const [existingGoal] = await db
    .select()
    .from(dailyGoals)
    .where(and(eq(dailyGoals.userId, userId), eq(dailyGoals.goalDate, today)))
    .limit(1);

  if (existingGoal) {
    await db
      .update(dailyGoals)
      .set({
        minutesCompleted: existingGoal.minutesCompleted + minutes,
        lessonsCompleted:
          activityType === 'lesson_completed'
            ? existingGoal.lessonsCompleted + 1
            : existingGoal.lessonsCompleted,
        updatedAt: new Date(),
      })
      .where(eq(dailyGoals.id, existingGoal.id));
  } else {
    await db.insert(dailyGoals).values({
      userId,
      goalDate: today,
      targetMinutes: profile?.dailyGoalMinutes ?? 15,
      minutesCompleted: minutes,
      lessonsCompleted: activityType === 'lesson_completed' ? 1 : 0,
    });
  }

  const [streak] = await db
    .select()
    .from(learningStreaks)
    .where(eq(learningStreaks.userId, userId))
    .limit(1);

  if (streak) {
    const last = streak.lastActivityDate;
    let currentStreak = streak.currentStreak;
    const daysSinceActivity = last
      ? Math.floor((Date.parse(`${today}T00:00:00Z`) - Date.parse(`${last}T00:00:00Z`)) / 86_400_000)
      : Number.POSITIVE_INFINITY;
    if (daysSinceActivity === 0) {
      // Already counted today.
    } else if (daysSinceActivity === 1) {
      currentStreak += 1;
    } else if (daysSinceActivity === 2) {
      const recentFreezes = await db
        .select({ id: learningActivity.id })
        .from(learningActivity)
        .where(
          and(
            eq(learningActivity.userId, userId),
            eq(learningActivity.activityType, 'streak_freeze'),
            gte(learningActivity.createdAt, new Date(Date.now() - 7 * 86_400_000)),
          ),
        )
        .limit(1);
      if (recentFreezes.length === 0) {
        await db.insert(learningActivity).values({
          userId,
          activityType: 'streak_freeze',
          title: 'Used weekly streak freeze',
          metadata: { date: today },
        });
        currentStreak += 1;
      } else {
        currentStreak = 1;
      }
    } else {
      currentStreak = 1;
    }

    await db
      .update(learningStreaks)
      .set({
        currentStreak,
        longestStreak: Math.max(streak.longestStreak, currentStreak),
        lastActivityDate: today,
        updatedAt: new Date(),
      })
      .where(eq(learningStreaks.userId, userId));
  }
}

export async function completeLesson(
  userId: string,
  lessonId: string,
  input: { scorePercent?: number; timeSpentSeconds?: number },
) {
  const [lesson] = await db.select().from(lessons).where(eq(lessons.id, lessonId)).limit(1);
  if (!lesson) throw new ApiError(404, 'Lesson not found');

  const [existing] = await db
    .select()
    .from(lessonProgress)
    .where(and(eq(lessonProgress.userId, userId), eq(lessonProgress.lessonId, lessonId)))
    .limit(1);

  if (existing) {
    await db
      .update(lessonProgress)
      .set({
        completed: 1,
        scorePercent: input.scorePercent?.toFixed(2) ?? existing.scorePercent,
        timeSpentSeconds: input.timeSpentSeconds ?? existing.timeSpentSeconds,
        completedAt: existing.completedAt ?? new Date(),
        lastAccessedAt: new Date(),
        updatedAt: new Date(),
      })
      .where(eq(lessonProgress.id, existing.id));
  } else {
    await db.insert(lessonProgress).values({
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

export async function submitQuiz(
  userId: string,
  exerciseId: string,
  answers: Array<{ questionId: string; answer: string }>,
) {
  const [exercise] = await db
    .select()
    .from(exercises)
    .where(eq(exercises.id, exerciseId))
    .limit(1);
  if (!exercise) throw new ApiError(404, 'Exercise not found');

  const qs = await db.select().from(questions).where(eq(questions.exerciseId, exerciseId));
  const graded = qs.map((q) => {
    const given = answers.find((a) => a.questionId === q.id)?.answer?.trim() ?? '';
    const correct =
      given.localeCompare(q.correctAnswer.trim(), undefined, { sensitivity: 'accent' }) === 0;
    return {
      questionId: q.id,
      answer: given,
      correct,
      correctAnswer: q.correctAnswer,
      explanation: q.explanation,
    };
  }).filter((result) => answers.some((answer) => answer.questionId === result.questionId));

  if (graded.length !== answers.length) {
    throw new ApiError(400, 'One or more submitted questions do not belong to this exercise');
  }

  const score = graded.filter((g) => g.correct).length;
  const maxScore = graded.length;

  const [attempt] = await db
    .insert(quizAttempts)
    .values({
      userId,
      exerciseId,
      score,
      maxScore,
      answers: graded.map(({ questionId, answer, correct }) => ({ questionId, answer, correct })),
    })
    .returning();

  await recordActivity(
    userId,
    'quiz_completed',
    `Quiz: ${exercise.title}`,
    { exerciseId, score, maxScore },
    8,
  );

  return {
    attemptId: attempt.id,
    score,
    maxScore,
    percent: maxScore === 0 ? 0 : Math.round((score / maxScore) * 100),
    results: graded,
  };
}

export async function getMistakes(userId: string) {
  const attempts = await db
    .select()
    .from(quizAttempts)
    .where(eq(quizAttempts.userId, userId))
    .orderBy(desc(quizAttempts.completedAt))
    .limit(100);

  const latestByQuestion = new Map<string, {
    exerciseId: string;
    answer: string;
    completedAt: Date;
    correct: boolean;
  }>();
  for (const attempt of attempts) {
    for (const answer of attempt.answers) {
      if (!latestByQuestion.has(answer.questionId)) {
        latestByQuestion.set(answer.questionId, {
          exerciseId: attempt.exerciseId,
          answer: answer.answer,
          completedAt: attempt.completedAt,
          correct: answer.correct,
        });
      }
    }
  }

  const missed = [...latestByQuestion.entries()].filter(([, answer]) => !answer.correct);
  if (!missed.length) return [];
  const questionIds = missed.map(([questionId]) => questionId);
  const questionRows = await db.select().from(questions).where(inArray(questions.id, questionIds));
  const exerciseIds = [...new Set(missed.map(([, answer]) => answer.exerciseId))];
  const exerciseRows = await db
    .select({
      id: exercises.id,
      title: exercises.title,
      grammarTopicId: exercises.grammarTopicId,
      levelCode: exercises.levelCode,
    })
    .from(exercises)
    .where(inArray(exercises.id, exerciseIds));
  const topicIds = exerciseRows.flatMap((exercise) => exercise.grammarTopicId ?? []);
  const topicRows = topicIds.length
    ? await db
        .select({ id: grammarTopics.id, title: grammarTopics.title })
        .from(grammarTopics)
        .where(inArray(grammarTopics.id, topicIds))
    : [];

  return missed.flatMap(([questionId, attempt]) => {
    const question = questionRows.find((row) => row.id === questionId);
    const exercise = exerciseRows.find((row) => row.id === attempt.exerciseId);
    if (!question || !exercise) return [];
    return [{
      questionId,
      exerciseId: attempt.exerciseId,
      exerciseTitle: exercise.title,
      topic: topicRows.find((topic) => topic.id === exercise.grammarTopicId)?.title ?? exercise.title,
      levelCode: exercise.levelCode,
      prompt: question.prompt,
      options: question.options ?? [],
      explanation: question.explanation,
      lastAnswer: attempt.answer,
      missedAt: attempt.completedAt,
    }];
  });
}

export async function reportMistake(
  userId: string,
  input: { itemType: 'lesson' | 'question'; itemId: string; message: string },
) {
  await db.insert(learningActivity).values({
    userId,
    activityType: 'content_report',
    title: `Reported ${input.itemType} issue`,
    metadata: input,
  });
  return { submitted: true };
}

export async function reviewVocabulary(
  userId: string,
  vocabularyId: string,
  remembered: boolean,
) {
  const [word] = await db.select().from(vocabulary).where(eq(vocabulary.id, vocabularyId)).limit(1);
  if (!word) throw new ApiError(404, 'Vocabulary item not found');

  const [existing] = await db
    .select()
    .from(vocabularyProgress)
    .where(
      and(
        eq(vocabularyProgress.userId, userId),
        eq(vocabularyProgress.vocabularyId, vocabularyId),
      ),
    )
    .limit(1);

  const now = new Date();
  const schedule = calculateVocabularyReview(
    existing
      ? {
          intervalDays: existing.intervalDays,
          repetitions: existing.repetitions,
          easeFactor: existing.easeFactor,
        }
      : undefined,
    remembered,
    now,
  );

  if (existing) {
    await db
      .update(vocabularyProgress)
      .set({
        status: schedule.status,
        easeFactor: schedule.easeFactor.toFixed(2),
        intervalDays: schedule.intervalDays,
        repetitions: schedule.repetitions,
        nextReviewAt: schedule.nextReviewAt,
        lastReviewedAt: now,
        updatedAt: now,
      })
      .where(eq(vocabularyProgress.id, existing.id));
  } else {
    await db.insert(vocabularyProgress).values({
      userId,
      vocabularyId,
      status: schedule.status,
      easeFactor: schedule.easeFactor.toFixed(2),
      intervalDays: schedule.intervalDays,
      repetitions: schedule.repetitions,
      nextReviewAt: schedule.nextReviewAt,
      lastReviewedAt: now,
    });
  }

  await recordActivity(userId, 'vocabulary_review', `Reviewed: ${word.german}`, { vocabularyId }, 2);
  return {
    vocabularyId,
    status: schedule.status,
    nextReviewAt: schedule.nextReviewAt,
  };
}

export async function getDashboard(userId: string) {
  const [profile] = await db
    .select()
    .from(learnerProfiles)
    .where(eq(learnerProfiles.userId, userId))
    .limit(1);
  const [streak] = await db
    .select()
    .from(learningStreaks)
    .where(eq(learningStreaks.userId, userId))
    .limit(1);
  const [todayGoal] = await db
    .select()
    .from(dailyGoals)
    .where(and(eq(dailyGoals.userId, userId), eq(dailyGoals.goalDate, todayIsoDate())))
    .limit(1);
  const [recentFreeze] = await db
    .select({ id: learningActivity.id })
    .from(learningActivity)
    .where(
      and(
        eq(learningActivity.userId, userId),
        eq(learningActivity.activityType, 'streak_freeze'),
        gte(learningActivity.createdAt, new Date(Date.now() - 7 * 86_400_000)),
      ),
    )
    .limit(1);

  const completedLessons = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(lessonProgress)
    .where(and(eq(lessonProgress.userId, userId), eq(lessonProgress.completed, 1)));

  const vocabLearned = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(vocabularyProgress)
    .where(eq(vocabularyProgress.userId, userId));

  const recent = await db
    .select()
    .from(learningActivity)
    .where(eq(learningActivity.userId, userId))
    .orderBy(desc(learningActivity.createdAt))
    .limit(8);

  const dueVocab = await db
    .select({
      id: vocabulary.id,
      german: vocabulary.german,
      english: vocabulary.english,
      gender: vocabulary.gender,
      nextReviewAt: vocabularyProgress.nextReviewAt,
    })
    .from(vocabularyProgress)
    .innerJoin(vocabulary, eq(vocabulary.id, vocabularyProgress.vocabularyId))
    .where(
      and(
        eq(vocabularyProgress.userId, userId),
        lte(vocabularyProgress.nextReviewAt, new Date()),
      ),
    )
    .orderBy(vocabularyProgress.nextReviewAt)
    .limit(5);
  const [dueVocabularyCount] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(vocabularyProgress)
    .where(
      and(
        eq(vocabularyProgress.userId, userId),
        lte(vocabularyProgress.nextReviewAt, new Date()),
      ),
    );

  const [lastOpened] = await db
    .select({ lesson: lessons })
    .from(lessonProgress)
    .innerJoin(lessons, eq(lessons.id, lessonProgress.lessonId))
    .where(eq(lessonProgress.userId, userId))
    .orderBy(desc(lessonProgress.lastAccessedAt))
    .limit(1);

  const completedLessonRows = await db
    .select({ lessonId: lessonProgress.lessonId })
    .from(lessonProgress)
    .where(and(eq(lessonProgress.userId, userId), eq(lessonProgress.completed, 1)));
  const completedLessonIds = new Set(completedLessonRows.map((row) => row.lessonId));
  const publishedLessons = await db
    .select()
    .from(lessons)
    .where(eq(lessons.status, 'published'))
    .orderBy(lessons.sortOrder);
  const recommended = publishedLessons
    .filter((lesson) => !completedLessonIds.has(lesson.id))
    .slice(0, 5);
  const [drill] = await db
    .select({ id: exercises.id, title: exercises.title })
    .from(exercises)
    .where(
      and(
        eq(exercises.status, 'published'),
        eq(exercises.levelCode, profile?.currentLevel ?? 'A1'),
      ),
    )
    .orderBy(exercises.sortOrder)
    .limit(1);

  return {
    profile,
    streak: {
      ...(streak ?? { currentStreak: 0, longestStreak: 0 }),
      freezeAvailable: !recentFreeze,
    },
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
    continueLesson: lastOpened?.lesson ?? recommended[0] ?? null,
    todayPlan: {
      reviewCount: dueVocabularyCount?.count ?? 0,
      lesson: lastOpened?.lesson ?? recommended[0] ?? null,
      drill: drill ?? null,
    },
    recentActivity: recent,
    vocabularyDue: dueVocab,
  };
}

export async function getAnalytics(userId: string) {
  const dashboard = await getDashboard(userId);
  const weekActivities = await db
    .select({
      activityType: learningActivity.activityType,
      metadata: learningActivity.metadata,
    })
    .from(learningActivity)
    .where(
      and(
        eq(learningActivity.userId, userId),
        gte(learningActivity.createdAt, new Date(Date.now() - 7 * 86_400_000)),
      ),
    );
  const attempts = await db
    .select()
    .from(quizAttempts)
    .where(eq(quizAttempts.userId, userId))
    .orderBy(desc(quizAttempts.completedAt))
    .limit(20);

  const avgScore =
    attempts.length === 0
      ? 0
      : Math.round(
          attempts.reduce((sum, a) => sum + (a.maxScore ? (a.score / a.maxScore) * 100 : 0), 0) /
            attempts.length,
        );

  const strengths: string[] = [];
  const weaknesses: string[] = [];
  if (avgScore >= 80) strengths.push('Quiz accuracy');
  else weaknesses.push('Quiz accuracy');
  if ((dashboard.streak.currentStreak ?? 0) >= 3) strengths.push('Consistency');
  else weaknesses.push('Daily consistency');
  if ((dashboard.stats.vocabularyLearned ?? 0) >= 10) strengths.push('Vocabulary growth');
  else weaknesses.push('Vocabulary practice');

  return {
    ...dashboard.stats,
    streak: dashboard.streak,
    averageQuizScore: avgScore,
    recentQuizzes: attempts,
    strengths,
    weaknesses,
    level: dashboard.profile?.currentLevel ?? 'A1',
    timeSpentEstimateMinutes: (dashboard.dailyGoal.minutesCompleted ?? 0) + attempts.length * 5,
    weeklySummary: {
      wordsReviewed: weekActivities.filter((activity) => activity.activityType === 'vocabulary_review').length,
      minutesSpent: weekActivities.reduce(
        (total, activity) => total + Number(activity.metadata?.estimatedMinutes ?? 0),
        0,
      ),
    },
  };
}
