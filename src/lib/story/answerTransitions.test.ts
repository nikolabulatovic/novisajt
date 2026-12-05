import { describe, expect, it } from 'vitest';

import {
  CognitiveDissonanceStepId,
  StageId,
} from '@/src/contexts/NavigationContext';
import { AnswerId } from '@/src/lib/answerIds';

import { nextAfterCognitiveDissonanceStep } from './answerTransitions';

describe('nextAfterCognitiveDissonanceStep', () => {
  const fromExplanation = (answers: Record<string, string>) =>
    nextAfterCognitiveDissonanceStep(
      CognitiveDissonanceStepId.Explanation,
      AnswerId.CONTINUE,
      answers,
    );

  it('goes on to seven-days after VeganSociety "No"', () => {
    expect(fromExplanation({ [StageId.VeganSociety]: AnswerId.NO })).toEqual({
      type: 'step',
      stepId: CognitiveDissonanceStepId.SevenDays,
    });
  });

  it('skips seven-days after VeganSociety "Yes"', () => {
    expect(fromExplanation({ [StageId.VeganSociety]: AnswerId.YES })).toEqual({
      type: 'step',
      stepId: CognitiveDissonanceStepId.VeganChallenge,
    });
  });

  it('goes on to seven-days when VeganSociety was never answered', () => {
    expect(fromExplanation({})).toEqual({
      type: 'step',
      stepId: CognitiveDissonanceStepId.SevenDays,
    });
  });
});
