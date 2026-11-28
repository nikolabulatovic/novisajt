/**
 * Answers that clear a {@link StageId.Evaluation} question: aware (`admit`) or ready to change (`act`).
 * Order of options can differ per question (e.g. Q1 lists `act` before `admit`).
 */
export const PASSING_EVALUATION_ANSWERS = new Set(['admit', 'act']);

const QUESTION_IDS = [1, 2, 3] as const;

export const REQUIRED_PASSING_ANSWERS = 2;

export function characterEvaluationAnswersMeetBar(
  answers: Record<string, string>,
): boolean {
  const passing = QUESTION_IDS.filter((id) => {
    const raw = answers[`q${id}`];
    return raw !== undefined && PASSING_EVALUATION_ANSWERS.has(raw);
  }).length;
  return passing >= REQUIRED_PASSING_ANSWERS;
}
