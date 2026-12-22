export type VocabularyReviewState = {
  status: 'learning' | 'review' | 'mastered';
  intervalDays: number;
  repetitions: number;
  easeFactor: number;
  nextReviewAt: Date;
};

export function calculateVocabularyReview(
  previous: { intervalDays: number; repetitions: number; easeFactor: string | number } | undefined,
  remembered: boolean,
  now: Date,
): VocabularyReviewState {
  let status: VocabularyReviewState['status'] = 'learning';
  let intervalDays = 0;
  let repetitions = 0;
  let easeFactor = Number(previous?.easeFactor ?? '2.50');
  const nextReviewAt = new Date(now);

  if (remembered) {
    repetitions = (previous?.repetitions ?? 0) + 1;
    intervalDays =
      repetitions === 1
        ? 1
        : repetitions === 2
          ? 3
          : Math.min(90, Math.round(Math.max(1, previous?.intervalDays ?? 1) * easeFactor));
    easeFactor = Math.min(3, easeFactor + 0.05);
    status = repetitions >= 5 ? 'mastered' : 'review';
    nextReviewAt.setUTCDate(nextReviewAt.getUTCDate() + intervalDays);
  } else {
    easeFactor = Math.max(1.3, easeFactor - 0.2);
    nextReviewAt.setUTCMinutes(nextReviewAt.getUTCMinutes() + 10);
  }

  return {
    status,
    intervalDays,
    repetitions,
    easeFactor,
    nextReviewAt,
  };
}
