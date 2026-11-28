import { describe, expect, it } from 'vitest';

import { characterEvaluationAnswersMeetBar } from './characterEvaluationBar';

describe('characterEvaluationAnswersMeetBar', () => {
  it('passes when all three answers are passing', () => {
    expect(
      characterEvaluationAnswersMeetBar({ q1: 'act', q2: 'admit', q3: 'act' }),
    ).toBe(true);
  });

  it('passes when exactly two answers are passing', () => {
    expect(
      characterEvaluationAnswersMeetBar({
        q1: 'act',
        q2: 'comfort',
        q3: 'admit',
      }),
    ).toBe(true);
    expect(
      characterEvaluationAnswersMeetBar({
        q1: 'conform',
        q2: 'admit',
        q3: 'act',
      }),
    ).toBe(true);
  });

  it('fails when only one answer is passing', () => {
    expect(
      characterEvaluationAnswersMeetBar({
        q1: 'act',
        q2: 'comfort',
        q3: 'conform',
      }),
    ).toBe(false);
  });

  it('fails when no answers are passing', () => {
    expect(
      characterEvaluationAnswersMeetBar({
        q1: 'comfort',
        q2: 'conform',
        q3: 'comfort',
      }),
    ).toBe(false);
  });
});
