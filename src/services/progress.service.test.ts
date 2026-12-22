import assert from 'node:assert/strict';
import test from 'node:test';
import { loginSchema } from '../validators/auth.validators.js';
import { calculateVocabularyReview } from './spacedRepetition.js';

const now = new Date('2026-01-01T12:00:00.000Z');

test('a missed vocabulary answer returns in ten minutes and resets progress', () => {
  const result = calculateVocabularyReview(
    { intervalDays: 8, repetitions: 3, easeFactor: '2.60' },
    false,
    now,
  );

  assert.equal(result.status, 'learning');
  assert.equal(result.repetitions, 0);
  assert.equal(result.intervalDays, 0);
  assert.equal(result.easeFactor, 2.4);
  assert.equal(result.nextReviewAt.toISOString(), '2026-01-01T12:10:00.000Z');
});

test('remembered vocabulary receives increasing intervals', () => {
  const first = calculateVocabularyReview(undefined, true, now);
  const second = calculateVocabularyReview(first, true, first.nextReviewAt);
  const third = calculateVocabularyReview(second, true, second.nextReviewAt);

  assert.equal(first.intervalDays, 1);
  assert.equal(second.intervalDays, 3);
  assert.equal(third.intervalDays, 8);
  assert.equal(third.status, 'review');
});

test('five successful repetitions mark a word mastered', () => {
  let state = calculateVocabularyReview(undefined, true, now);
  for (let repetition = 1; repetition < 5; repetition += 1) {
    state = calculateVocabularyReview(state, true, state.nextReviewAt);
  }
  assert.equal(state.repetitions, 5);
  assert.equal(state.status, 'mastered');
});

test('login validation normalizes email and rejects malformed addresses', () => {
  const parsed = loginSchema.safeParse({
    email: '  LEARNER@example.com ',
    password: 'secret',
  });
  assert.equal(parsed.success, true);
  if (parsed.success) assert.equal(parsed.data.email, 'learner@example.com');
  assert.equal(loginSchema.safeParse({ email: 'not-an-email', password: 'x' }).success, false);
});
