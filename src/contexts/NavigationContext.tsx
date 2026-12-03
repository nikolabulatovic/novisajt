'use client';

import { ReactNode, createContext, useContext } from 'react';

export const StageId = {
  Choice: 'choice-stage',
  Intro: 'red-pill-intro',
  Evaluation: 'character-evaluation',
  CharacterIncompatible: 'character-incompatible',
  Explanation: 'question-explanation',
  HistoricalIntro: 'historical-intro',
  HistoricalSlavery: 'historical-slavery',
  HistoricalAuthoritarianism: 'historical-authoritarianism',
  PersonalAccountability: 'personal-accountability',
  InjusticePersists: 'injustice-persists',
  PersonalQuestion: 'personal-question',
  WouldYouLikeToBe: 'would-you-like-to-be',
  RecognizingInjustice: 'recognizing-injustice',
  BreakingQuestion: 'breaking-question',
  StillWantToKnow: 'still-want-to-know',
  StayComfortable: 'stay-comfortable',
  ApatheticStance: 'apathetic-stance',
  SpasaStory: 'spasa-story',
  SpasaRevelation: 'spasa-revelation',
  OtherPigs: 'other-pigs',
  WantToSeeThem: 'want-to-see-them',
  RootOfTheProblem: 'root-of-the-problem',
  AnimalsTreatedAsProducts: 'animals-treated-as-products',
  LetThemLive: 'let-them-live',
  AcceptingSelfOwnership: 'accepting-self-ownership',
  DishonestSelfOwnership: 'dishonest-self-ownership',
  FromTheWild: 'from-the-wild',
  ViciousCycle: 'vicious-cycle',
  CowFate: 'cow-fate',
  AnimalCostOfLiving: 'animal-cost-of-living',
  ReproductionControl: 'reproduction-control',
  SolutionUse: 'solution-use',
  SolutionKnow: 'solution-know',
  VeganDietHealth: 'vegan-diet-health',
  AdditionalResources: 'additional-resources',
  NotAcceptingHealth: 'not-accepting-health',
  HealthVeganChallengeOffer: 'health-vegan-challenge-offer',
  HealthVeganChallenge: 'health-vegan-challenge',
  SolutionChoice: 'solution-choice',
  AddressingContradiction: 'addressing-contradiction',
  NotHonest: 'not-honest',
  AlignBehaviour: 'align-behaviour',
  VeganSociety: 'vegan-society',
  FittingInSociety: 'fitting-in-society',
  Excuse: 'excuse',
  DoubleStandard: 'double-standard',
  NotThreatened: 'not-threatened',
  YouAreResponsible: 'you-are-responsible',
  CognitiveDissonance: 'cognitive-dissonance',
  VeganChallenge: 'vegan-challenge',
  ActResponsibly: 'act-responsibly',
  NotWhoYouThink: 'not-who-you-think',
  AvoidingResponsibility: 'avoiding-responsibility',
  OkWithInjustice: 'ok-with-injustice',
  VeganismPrinciple: 'veganism-principle',
  RighteousChoice: 'righteous-choice',
  CourageousChoice: 'courageous-choice',
  JoinUs: 'join-us',
} as const;

export type Stage = (typeof StageId)[keyof typeof StageId];

export type StepId = string;

export const PersonalAccountabilityStepId = {
  Initial: 'initial',
  OnlyBecauseOthers: 'only-because-others',
} as const;

export const CharacterEvaluationStepId = {
  Q1: 'q1',
  Q2: 'q2',
  Q3: 'q3',
} as const;

export const JoinUsStepId = {
  Follow: 'follow',
  Share: 'share',
  Community: 'community',
} as const;

export const WantToSeeThemStepId = {
  Prompt: 'prompt',
  Watch: 'watch',
  Decline: 'decline',
} as const;

export const CognitiveDissonanceStepId = {
  Explanation: 'explanation',
  SevenDays: 'seven-days',
  VeganChallenge: 'vegan-challenge',
} as const;

/** Default deep-link step when `currentStepId` is null for multi-step stages. */
export function defaultStepIdForStage(stage: Stage): StepId | null {
  switch (stage) {
    case StageId.PersonalAccountability:
      return PersonalAccountabilityStepId.Initial;
    case StageId.Evaluation:
      return CharacterEvaluationStepId.Q1;
    case StageId.JoinUs:
      return JoinUsStepId.Follow;
    case StageId.WantToSeeThem:
      return WantToSeeThemStepId.Prompt;
    case StageId.CognitiveDissonance:
      return CognitiveDissonanceStepId.Explanation;
    default:
      return null;
  }
}

interface NavigationContextType {
  currentStage: Stage;
  currentStepId: StepId | null;
  navigateToStage: (stage: Stage, stepId?: StepId | null) => void;
}

const NavigationContext = createContext<NavigationContextType | undefined>(
  undefined,
);

export function NavigationProvider({
  children,
  currentStage,
  currentStepId,
  navigateToStage,
}: {
  children: ReactNode;
  currentStage: Stage;
  currentStepId: StepId | null;
  navigateToStage: (stage: Stage, stepId?: StepId | null) => void;
}) {
  return (
    <NavigationContext.Provider
      value={{ currentStage, currentStepId, navigateToStage }}
    >
      {children}
    </NavigationContext.Provider>
  );
}

export function useNavigation() {
  const context = useContext(NavigationContext);
  if (context === undefined) {
    throw new Error('useNavigation must be used within a NavigationProvider');
  }
  return context;
}
