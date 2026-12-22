export * from './enums.js';
export * from './users.js';
export * from './profiles.js';
export * from './content.js';
export * from './progress.js';
export * from './conversations.js';

import { conversationMessages, conversationSessions } from './conversations.js';
import {
  conversationScenarios,
  courses,
  exercises,
  grammarTopics,
  languageLevels,
  lessonContent,
  lessons,
  modules,
  questions,
  vocabulary,
} from './content.js';
import { learnerProfiles } from './profiles.js';
import {
  dailyGoals,
  learningActivity,
  learningStreaks,
  lessonProgress,
  quizAttempts,
  vocabularyProgress,
} from './progress.js';
import { refreshTokens, users } from './users.js';

export const schema = {
  users,
  refreshTokens,
  learnerProfiles,
  languageLevels,
  courses,
  modules,
  lessons,
  lessonContent,
  vocabulary,
  grammarTopics,
  exercises,
  questions,
  conversationScenarios,
  lessonProgress,
  vocabularyProgress,
  quizAttempts,
  learningStreaks,
  dailyGoals,
  learningActivity,
  conversationSessions,
  conversationMessages,
};
