import { and, asc, eq, inArray, lte } from 'drizzle-orm';
import { db } from '../db/index.js';
import {
  courses,
  exercises,
  grammarTopics,
  languageLevels,
  lessonContent,
  lessons,
  modules,
  questions,
  vocabulary,
  conversationScenarios,
} from '../db/schema/content.js';
import { lessonProgress, vocabularyProgress } from '../db/schema/progress.js';
import { ApiError } from '../utils/ApiError.js';

export async function listLevels() {
  return db.select().from(languageLevels).orderBy(asc(languageLevels.sortOrder));
}

export async function getLearningPaths(userId?: string) {
  const levels = await listLevels();
  const allCourses = await db.select().from(courses).orderBy(asc(courses.sortOrder));
  const allModules = await db.select().from(modules).orderBy(asc(modules.sortOrder));
  const allLessons = await db.select().from(lessons).orderBy(asc(lessons.sortOrder));

  let completedLessonIds = new Set<string>();
  if (userId) {
    const progress = await db
      .select({ lessonId: lessonProgress.lessonId, completed: lessonProgress.completed })
      .from(lessonProgress)
      .where(and(eq(lessonProgress.userId, userId), eq(lessonProgress.completed, 1)));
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
    const fullyComplete =
      publishedLessons.length > 0 && completedCount === publishedLessons.length;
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
      nextUnlockHint:
        !unlocked && levelOrder.indexOf(level.code) > 0
          ? `Complete published lessons in ${levelOrder[levelOrder.indexOf(level.code) - 1]} to unlock`
          : null,
    };
  });
}

export async function getLessonById(lessonId: string, userId?: string) {
  const [lesson] = await db.select().from(lessons).where(eq(lessons.id, lessonId)).limit(1);
  if (!lesson) throw new ApiError(404, 'Lesson not found');

  if (userId) {
    const accessedAt = new Date();
    await db
      .insert(lessonProgress)
      .values({ userId, lessonId, completed: 0, lastAccessedAt: accessedAt })
      .onConflictDoUpdate({
        target: [lessonProgress.userId, lessonProgress.lessonId],
        set: { lastAccessedAt: accessedAt, updatedAt: accessedAt },
      });
  }

  const [content] = await db
    .select()
    .from(lessonContent)
    .where(eq(lessonContent.lessonId, lessonId))
    .limit(1);

  const words = await db.select().from(vocabulary).where(eq(vocabulary.lessonId, lessonId));
  const lessonExercises = await db
    .select()
    .from(exercises)
    .where(eq(exercises.lessonId, lessonId))
    .orderBy(asc(exercises.sortOrder));

  const exerciseIds = lessonExercises.map((e) => e.id);
  const exerciseQuestions =
    exerciseIds.length > 0
      ? await db
          .select()
          .from(questions)
          .where(inArray(questions.exerciseId, exerciseIds))
          .orderBy(asc(questions.sortOrder))
      : [];

  const siblings = await db
    .select()
    .from(lessons)
    .where(
      and(
        eq(lessons.moduleId, lesson.moduleId),
        eq(lessons.status, 'published'),
      ),
    )
    .orderBy(asc(lessons.sortOrder));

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

export async function listVocabulary(filters: {
  levelCode?: string;
  lessonId?: string;
  dueOnly?: boolean;
  userId?: string;
}) {
  if (filters.dueOnly && !filters.userId) return [];
  const levels = await listLevels();
  const level = filters.levelCode
    ? levels.find((l) => l.code === filters.levelCode)
    : undefined;

  const rows = await db.select().from(vocabulary).orderBy(asc(vocabulary.german));
  const dueIds = filters.dueOnly && filters.userId
    ? new Set(
        (await db
          .select({ vocabularyId: vocabularyProgress.vocabularyId })
          .from(vocabularyProgress)
          .where(
            and(
              eq(vocabularyProgress.userId, filters.userId),
              lte(vocabularyProgress.nextReviewAt, new Date()),
            ),
          ))
          .map((row) => row.vocabularyId),
      )
    : undefined;
  return rows.filter((row) => {
    if (filters.lessonId && row.lessonId !== filters.lessonId) return false;
    if (level && row.levelId !== level.id) return false;
    if (dueIds && !dueIds.has(row.id)) return false;
    return true;
  });
}

export async function listGrammarTopics(levelCode?: string) {
  const rows = await db
    .select()
    .from(grammarTopics)
    .where(eq(grammarTopics.status, 'published'))
    .orderBy(asc(grammarTopics.sortOrder));
  return levelCode ? rows.filter((r) => r.levelCode === levelCode) : rows;
}

export async function getGrammarTopic(slug: string) {
  const [topic] = await db
    .select()
    .from(grammarTopics)
    .where(eq(grammarTopics.slug, slug))
    .limit(1);
  if (!topic) throw new ApiError(404, 'Grammar topic not found');
  return topic;
}

export async function listPracticeExercises(filters: { type?: string; levelCode?: string }) {
  const rows = await db
    .select()
    .from(exercises)
    .where(eq(exercises.status, 'published'))
    .orderBy(asc(exercises.sortOrder));

  const filtered = rows.filter((row) => {
    if (filters.type && row.type !== filters.type) return false;
    if (filters.levelCode && row.levelCode !== filters.levelCode) return false;
    return true;
  });

  const ids = filtered.map((e) => e.id);
  const qs =
    ids.length > 0
      ? await db.select().from(questions).where(inArray(questions.exerciseId, ids))
      : [];

  return filtered.map((exercise) => ({
    ...exercise,
    questions: qs
      .filter((q) => q.exerciseId === exercise.id)
      .map(({ correctAnswer: _correctAnswer, ...rest }) => rest),
  }));
}

export async function getExerciseForQuiz(exerciseId: string) {
  const [exercise] = await db
    .select()
    .from(exercises)
    .where(eq(exercises.id, exerciseId))
    .limit(1);
  if (!exercise) throw new ApiError(404, 'Exercise not found');

  const qs = await db
    .select()
    .from(questions)
    .where(eq(questions.exerciseId, exerciseId))
    .orderBy(asc(questions.sortOrder));

  return {
    ...exercise,
    questions: qs.map(({ correctAnswer: _c, explanation: _e, ...rest }) => rest),
  };
}

export async function listScenarios() {
  return db
    .select()
    .from(conversationScenarios)
    .where(eq(conversationScenarios.isActive, true))
    .orderBy(asc(conversationScenarios.title));
}
