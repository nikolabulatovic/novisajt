import {
  type Stage,
  StageId,
  type StepId,
} from '@/src/contexts/NavigationContext';
import {
  type AnswerDestination,
  nextAfterAcceptingSelfOwnership,
  nextAfterActResponsibly,
  nextAfterAdditionalResources,
  nextAfterAddressingContradiction,
  nextAfterAlignBehaviour,
  nextAfterBreakingQuestion,
  nextAfterCognitiveDissonanceStep,
  nextAfterDoubleStandard,
  nextAfterExcuse,
  nextAfterFittingInSociety,
  nextAfterHealthVeganChallengeOffer,
  nextAfterLetThemLive,
  nextAfterPersonalAccountabilityStep,
  nextAfterPersonalQuestion,
  nextAfterSolutionChoice,
  nextAfterSolutionKnow,
  nextAfterSolutionUse,
  nextAfterStillWantToKnow,
  nextAfterVeganDietHealth,
  nextAfterVeganSociety,
  nextAfterWantToSeeThemStep,
  nextAfterWouldYouLikeToBe,
  nextAfterYouAreResponsible,
} from '@/src/lib/story/answerTransitions';

export const directStageTransitions: Partial<Record<Stage, Stage>> = {
  [StageId.RecognizingInjustice]: StageId.BreakingQuestion,
  [StageId.Intro]: StageId.Evaluation,
  [StageId.CharacterIncompatible]: StageId.Choice,
  [StageId.Explanation]: StageId.HistoricalIntro,
  [StageId.HistoricalIntro]: StageId.HistoricalSlavery,
  [StageId.HistoricalSlavery]: StageId.HistoricalAuthoritarianism,
  [StageId.HistoricalAuthoritarianism]: StageId.PersonalAccountability,
  [StageId.SpasaStory]: StageId.SpasaRevelation,
  [StageId.SpasaRevelation]: StageId.OtherPigs,
  [StageId.OtherPigs]: StageId.WantToSeeThem,
  [StageId.WantToSeeThem]: StageId.RootOfTheProblem,
  [StageId.RootOfTheProblem]: StageId.AnimalsTreatedAsProducts,
  [StageId.AnimalsTreatedAsProducts]: StageId.LetThemLive,
  [StageId.FromTheWild]: StageId.ReproductionControl,
  [StageId.ReproductionControl]: StageId.ViciousCycle,
  [StageId.ViciousCycle]: StageId.CowFate,
  [StageId.CowFate]: StageId.AnimalCostOfLiving,
  [StageId.AnimalCostOfLiving]: StageId.SolutionUse,
  [StageId.VeganismPrinciple]: StageId.RighteousChoice,
  [StageId.RighteousChoice]: StageId.CourageousChoice,
  [StageId.CourageousChoice]: StageId.JoinUs,
};

export const answerStageTransitions: Partial<
  Record<Stage, (answer: string, answers: Record<string, string>) => Stage>
> = {
  [StageId.PersonalQuestion]: nextAfterPersonalQuestion,
  [StageId.WouldYouLikeToBe]: nextAfterWouldYouLikeToBe,
  [StageId.BreakingQuestion]: nextAfterBreakingQuestion,
  [StageId.StillWantToKnow]: nextAfterStillWantToKnow,
  [StageId.LetThemLive]: nextAfterLetThemLive,
  [StageId.AcceptingSelfOwnership]: nextAfterAcceptingSelfOwnership,
  [StageId.SolutionUse]: nextAfterSolutionUse,
  [StageId.SolutionKnow]: nextAfterSolutionKnow,
  [StageId.VeganDietHealth]: nextAfterVeganDietHealth,
  [StageId.AdditionalResources]: nextAfterAdditionalResources,
  [StageId.HealthVeganChallengeOffer]: nextAfterHealthVeganChallengeOffer,
  [StageId.SolutionChoice]: nextAfterSolutionChoice,
  [StageId.AddressingContradiction]: nextAfterAddressingContradiction,
  [StageId.AlignBehaviour]: nextAfterAlignBehaviour,
  [StageId.VeganSociety]: nextAfterVeganSociety,
  [StageId.FittingInSociety]: nextAfterFittingInSociety,
  [StageId.Excuse]: nextAfterExcuse,
  [StageId.DoubleStandard]: nextAfterDoubleStandard,
  [StageId.YouAreResponsible]: nextAfterYouAreResponsible,
  [StageId.ActResponsibly]: nextAfterActResponsibly,
};

export const answerStepTransitions: Partial<
  Record<
    Stage,
    (
      stepId: StepId,
      answer: string,
      answers: Record<string, string>,
    ) => AnswerDestination
  >
> = {
  [StageId.PersonalAccountability]: nextAfterPersonalAccountabilityStep,
  [StageId.WantToSeeThem]: nextAfterWantToSeeThemStep,
  [StageId.CognitiveDissonance]: nextAfterCognitiveDissonanceStep,
};
