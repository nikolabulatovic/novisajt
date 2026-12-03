'use client';

import { useEffect, useRef, useState } from 'react';

import {
  CharacterEvaluationStepId,
  CognitiveDissonanceStepId,
  JoinUsStepId,
  PersonalAccountabilityStepId,
  Stage,
  StageId,
  type StepId,
  WantToSeeThemStepId,
  defaultStepIdForStage,
  useNavigation,
} from '@/src/contexts/NavigationContext';
import { useStoryFlow } from '@/src/contexts/StoryFlowContext';
import { useGenderedTranslations } from '@/src/hooks/useGenderedTranslations';
import {
  COGNITIVE_DISSONANCE_ORIGIN_KEY,
  cognitiveDissonanceOriginOf,
} from '@/src/lib/story/answerTransitions';

const stageLabelKeys: Record<Stage, string> = {
  [StageId.Choice]: 'stages.choice',
  [StageId.Intro]: 'stages.intro',
  [StageId.Evaluation]: 'stages.evaluation',
  [StageId.CharacterIncompatible]: 'stages.characterIncompatible',
  [StageId.Explanation]: 'stages.explanation',
  [StageId.HistoricalIntro]: 'stages.historicalIntro',
  [StageId.HistoricalSlavery]: 'stages.historicalSlavery',
  [StageId.HistoricalAuthoritarianism]: 'stages.historicalAuthoritarianism',
  [StageId.PersonalAccountability]: 'stages.personalAccountability',
  [StageId.InjusticePersists]: 'stages.injusticePersists',
  [StageId.PersonalQuestion]: 'stages.personalQuestion',
  [StageId.WouldYouLikeToBe]: 'stages.wouldYouLikeToBe',
  [StageId.RecognizingInjustice]: 'stages.recognizingInjustice',
  [StageId.BreakingQuestion]: 'stages.breakingQuestion',
  [StageId.StillWantToKnow]: 'stages.stillWantToKnow',
  [StageId.StayComfortable]: 'stages.stayComfortable',
  [StageId.ApatheticStance]: 'stages.apatheticStance',
  [StageId.SpasaStory]: 'stages.spasaStory',
  [StageId.SpasaRevelation]: 'stages.spasaRevelation',
  [StageId.OtherPigs]: 'stages.otherPigs',
  [StageId.WantToSeeThem]: 'stages.wantToSeeThem',
  [StageId.RootOfTheProblem]: 'stages.rootOfTheProblem',
  [StageId.AnimalsTreatedAsProducts]: 'stages.animalsTreatedAsProducts',
  [StageId.LetThemLive]: 'stages.letThemLive',
  [StageId.AcceptingSelfOwnership]: 'stages.acceptingSelfOwnership',
  [StageId.DishonestSelfOwnership]: 'stages.dishonestSelfOwnership',
  [StageId.FromTheWild]: 'stages.fromTheWild',
  [StageId.ViciousCycle]: 'stages.viciousCycle',
  [StageId.CowFate]: 'stages.cowFate',
  [StageId.AnimalCostOfLiving]: 'stages.animalCostOfLiving',
  [StageId.ReproductionControl]: 'stages.reproductionControl',
  [StageId.SolutionUse]: 'stages.solutionUse',
  [StageId.SolutionKnow]: 'stages.solutionKnow',
  [StageId.VeganDietHealth]: 'stages.veganDietHealth',
  [StageId.AdditionalResources]: 'stages.additionalResources',
  [StageId.NotAcceptingHealth]: 'stages.notAcceptingHealth',
  [StageId.HealthVeganChallengeOffer]: 'stages.healthVeganChallengeOffer',
  [StageId.HealthVeganChallenge]: 'stages.healthVeganChallenge',
  [StageId.SolutionChoice]: 'stages.solutionChoice',
  [StageId.AddressingContradiction]: 'stages.addressingContradiction',
  [StageId.NotHonest]: 'stages.notHonest',
  [StageId.AlignBehaviour]: 'stages.alignBehaviour',
  [StageId.VeganSociety]: 'stages.veganSociety',
  [StageId.FittingInSociety]: 'stages.fittingInSociety',
  [StageId.Excuse]: 'stages.excuse',
  [StageId.DoubleStandard]: 'stages.doubleStandard',
  [StageId.NotThreatened]: 'stages.notThreatened',
  [StageId.YouAreResponsible]: 'stages.youAreResponsible',
  [StageId.CognitiveDissonance]: 'stages.cognitiveDissonance',
  [StageId.VeganChallenge]: 'stages.veganChallenge',
  [StageId.ActResponsibly]: 'stages.actResponsibly',
  [StageId.NotWhoYouThink]: 'stages.notWhoYouThink',
  [StageId.AvoidingResponsibility]: 'stages.avoidingResponsibility',
  [StageId.OkWithInjustice]: 'stages.okWithInjustice',
  [StageId.VeganismPrinciple]: 'stages.veganismPrinciple',
  [StageId.RighteousChoice]: 'stages.righteousChoice',
  [StageId.CourageousChoice]: 'stages.courageousChoice',
  [StageId.JoinUs]: 'stages.joinUs',
};

interface StageNavItem {
  stage: Stage;
  depth: number;
  /** When set, opens this step inside `stage` (multi-step deep-link). */
  stepId?: StepId;
  /** Override label key; defaults to {@link stageLabelKeys}[stage]. */
  labelKey?: string;
}

const stageNavItems: StageNavItem[] = [
  { stage: StageId.Choice, depth: 0 },
  { stage: StageId.StayComfortable, depth: 1 },
  { stage: StageId.Intro, depth: 0 },
  {
    stage: StageId.Evaluation,
    depth: 0,
    stepId: CharacterEvaluationStepId.Q1,
    labelKey: 'stages.evaluationSteps.q1',
  },
  {
    stage: StageId.Evaluation,
    depth: 1,
    stepId: CharacterEvaluationStepId.Q2,
    labelKey: 'stages.evaluationSteps.q2',
  },
  {
    stage: StageId.Evaluation,
    depth: 1,
    stepId: CharacterEvaluationStepId.Q3,
    labelKey: 'stages.evaluationSteps.q3',
  },
  { stage: StageId.CharacterIncompatible, depth: 1 },
  { stage: StageId.Explanation, depth: 0 },
  { stage: StageId.HistoricalIntro, depth: 0 },
  { stage: StageId.HistoricalSlavery, depth: 0 },
  { stage: StageId.HistoricalAuthoritarianism, depth: 0 },
  {
    stage: StageId.PersonalAccountability,
    depth: 0,
    stepId: PersonalAccountabilityStepId.Initial,
  },
  {
    stage: StageId.PersonalAccountability,
    depth: 1,
    stepId: PersonalAccountabilityStepId.OnlyBecauseOthers,
    labelKey: 'stages.personalAccountabilitySteps.onlyBecauseOthers',
  },
  { stage: StageId.InjusticePersists, depth: 1 },
  { stage: StageId.PersonalQuestion, depth: 0 },
  { stage: StageId.WouldYouLikeToBe, depth: 1 },
  { stage: StageId.RecognizingInjustice, depth: 2 },
  { stage: StageId.BreakingQuestion, depth: 0 },
  { stage: StageId.StillWantToKnow, depth: 1 },
  { stage: StageId.ApatheticStance, depth: 1 },
  { stage: StageId.SpasaStory, depth: 0 },
  { stage: StageId.SpasaRevelation, depth: 0 },
  { stage: StageId.OtherPigs, depth: 0 },
  {
    stage: StageId.WantToSeeThem,
    depth: 0,
    stepId: WantToSeeThemStepId.Prompt,
  },
  {
    stage: StageId.WantToSeeThem,
    depth: 1,
    stepId: WantToSeeThemStepId.Watch,
    labelKey: 'stages.wantToSeeThemSteps.watch',
  },
  {
    stage: StageId.WantToSeeThem,
    depth: 1,
    stepId: WantToSeeThemStepId.Decline,
    labelKey: 'stages.wantToSeeThemSteps.decline',
  },
  { stage: StageId.RootOfTheProblem, depth: 0 },
  { stage: StageId.AnimalsTreatedAsProducts, depth: 0 },
  { stage: StageId.LetThemLive, depth: 0 },
  { stage: StageId.AcceptingSelfOwnership, depth: 1 },
  { stage: StageId.DishonestSelfOwnership, depth: 2 },
  { stage: StageId.FromTheWild, depth: 0 },
  { stage: StageId.ReproductionControl, depth: 0 },
  { stage: StageId.ViciousCycle, depth: 0 },
  { stage: StageId.CowFate, depth: 0 },
  { stage: StageId.AnimalCostOfLiving, depth: 0 },
  { stage: StageId.SolutionUse, depth: 0 },
  { stage: StageId.SolutionKnow, depth: 0 },
  { stage: StageId.VeganDietHealth, depth: 1 },
  { stage: StageId.AdditionalResources, depth: 2 },
  { stage: StageId.HealthVeganChallengeOffer, depth: 3 },
  { stage: StageId.HealthVeganChallenge, depth: 4 },
  { stage: StageId.NotAcceptingHealth, depth: 4 },
  { stage: StageId.SolutionChoice, depth: 0 },
  { stage: StageId.AddressingContradiction, depth: 1 },
  { stage: StageId.NotHonest, depth: 2 },
  { stage: StageId.AlignBehaviour, depth: 0 },
  { stage: StageId.VeganSociety, depth: 1 },
  { stage: StageId.FittingInSociety, depth: 2 },
  { stage: StageId.Excuse, depth: 2 },
  { stage: StageId.DoubleStandard, depth: 2 },
  { stage: StageId.YouAreResponsible, depth: 3 },
  { stage: StageId.ActResponsibly, depth: 3 },
  // Shared by Excuse, DoubleStandard, YouAreResponsible and ActResponsibly.
  {
    stage: StageId.CognitiveDissonance,
    depth: 3,
    stepId: CognitiveDissonanceStepId.Explanation,
  },
  {
    stage: StageId.CognitiveDissonance,
    depth: 4,
    stepId: CognitiveDissonanceStepId.SevenDays,
    labelKey: 'stages.cognitiveDissonanceSteps.sevenDays',
  },
  {
    stage: StageId.CognitiveDissonance,
    depth: 4,
    stepId: CognitiveDissonanceStepId.VeganChallenge,
    labelKey: 'stages.cognitiveDissonanceSteps.veganChallenge',
  },
  { stage: StageId.VeganChallenge, depth: 5 },
  // Declined challenge → ending for the branch that entered (in branch order).
  { stage: StageId.NotThreatened, depth: 5 },
  { stage: StageId.OkWithInjustice, depth: 5 },
  { stage: StageId.AvoidingResponsibility, depth: 5 },
  { stage: StageId.NotWhoYouThink, depth: 5 },
  { stage: StageId.VeganismPrinciple, depth: 0 },
  { stage: StageId.RighteousChoice, depth: 0 },
  { stage: StageId.CourageousChoice, depth: 0 },
  {
    stage: StageId.JoinUs,
    depth: 0,
    stepId: JoinUsStepId.Follow,
    labelKey: 'stages.joinUsSteps.follow',
  },
  {
    stage: StageId.JoinUs,
    depth: 1,
    stepId: JoinUsStepId.Share,
    labelKey: 'stages.joinUsSteps.share',
  },
  {
    stage: StageId.JoinUs,
    depth: 1,
    stepId: JoinUsStepId.Community,
    labelKey: 'stages.joinUsSteps.community',
  },
];

function isNavItemActive(
  item: StageNavItem,
  currentStage: Stage,
  currentStepId: StepId | null,
): boolean {
  if (currentStage !== item.stage) return false;
  if (item.stepId == null) {
    return currentStepId == null;
  }
  const effectiveStep =
    currentStepId ?? defaultStepIdForStage(item.stage) ?? item.stepId;
  return effectiveStep === item.stepId;
}

export default function NavigationMenu() {
  const { t, label } = useGenderedTranslations('navigation-menu');
  const { currentStage, currentStepId, navigateToStage } = useNavigation();
  const { forgetAnswers } = useStoryFlow();
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  // Close on outside click or Escape
  useEffect(() => {
    if (!isOpen) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  const handleNavClick = (stage: Stage, stepId?: StepId) => {
    // A jump skips the answer that records the branch; don't let an old one win.
    forgetAnswers([COGNITIVE_DISSONANCE_ORIGIN_KEY]);
    navigateToStage(stage, stepId ?? null);
    setIsOpen(false);
  };

  return (
    <div ref={menuRef} className="fixed top-4 right-4 z-[100]">
      {/* Menu Button */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="w-12 h-12 rounded-full bg-gray-900/80 backdrop-blur-md border border-gray-800/50 hover:bg-gray-800/80 transition-all duration-300 flex items-center justify-center group hover:scale-110 shadow-lg"
        aria-label={t('toggleAriaLabel')}
        aria-expanded={isOpen}
        aria-controls="story-nav-panel"
      >
        <svg
          className={`w-6 h-6 text-gray-300 transition-transform duration-300 ${
            isOpen ? 'rotate-90' : ''
          }`}
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d={isOpen ? 'M6 18L18 6M6 6l12 12' : 'M4 6h16M4 12h16M4 18h16'}
          />
        </svg>
      </button>

      {/* Menu Panel */}
      <div
        id="story-nav-panel"
        inert={!isOpen}
        aria-hidden={!isOpen}
        className={`absolute top-16 right-0 w-56 sm:w-64 max-w-[calc(100vw-2rem)] bg-gray-900/95 backdrop-blur-lg border border-gray-800/50 rounded-xl shadow-2xl overflow-hidden transition-all duration-300 ${
          isOpen
            ? 'opacity-100 translate-y-0 pointer-events-auto'
            : 'opacity-0 -translate-y-4 pointer-events-none'
        }`}
      >
        <div className="p-2 max-h-[70vh] overflow-y-auto">
          <div className="px-3 py-2 border-b border-gray-800/50 mb-2">
            <h3 className="text-sm font-medium text-gray-400 uppercase tracking-wide">
              {t('title')}
            </h3>
          </div>
          {stageNavItems.map((item) => {
            const { stage, depth, stepId, labelKey } = item;
            const isActive = isNavItemActive(item, currentStage, currentStepId);
            const hasIndent = depth > 0;
            // Endings shared via Cognitive Dissonance: show which branch they belong to.
            const originStage =
              stepId == null ? cognitiveDissonanceOriginOf(stage) : undefined;
            return (
              <button
                key={`${stage}:${stepId ?? ''}`}
                type="button"
                onClick={() => handleNavClick(stage, stepId)}
                className={`w-full text-left px-4 py-3 rounded-lg transition-all duration-200 mb-1 ${
                  isActive
                    ? 'bg-gray-800/60 border border-gray-700/50 text-gray-100'
                    : 'text-gray-300 hover:bg-gray-800/40 hover:text-gray-100'
                }`}
                style={{
                  paddingLeft: `${16 + depth * 12}px`,
                }}
              >
                <div className="flex items-center justify-between">
                  {/* Baseline keeps └ on the label line when a hint wraps below */}
                  <div
                    className={`flex gap-2 ${originStage ? 'items-baseline' : 'items-center'}`}
                  >
                    {hasIndent ? (
                      <span className="text-gray-500 text-xs leading-none">
                        └
                      </span>
                    ) : null}
                    <div
                      className="flex flex-col"
                      style={{ fontFamily: 'var(--font-inter), sans-serif' }}
                    >
                      <span className="text-sm font-light">
                        {label(labelKey ?? stageLabelKeys[stage])}
                      </span>
                      {originStage ? (
                        <span className="text-xs font-light text-gray-500">
                          ← {label(stageLabelKeys[originStage])}
                        </span>
                      ) : null}
                    </div>
                  </div>
                  {isActive && (
                    <div className="w-2 h-2 rounded-full bg-red-500/80"></div>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
