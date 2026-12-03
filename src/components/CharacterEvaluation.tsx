'use client';

import { MouseEvent, useEffect, useRef, useState } from 'react';

import { STORY_STAGE_TEXT_SIZE_CLASS } from '@/src/constants/storyStageTokens';
import { useGpuEffects } from '@/src/contexts/GpuEffectsContext';
import {
  CharacterEvaluationStepId,
  StageId,
  type StepId,
  useNavigation,
} from '@/src/contexts/NavigationContext';
import { useStoryFlow } from '@/src/contexts/StoryFlowContext';
import { useAnswerChoiceRipples } from '@/src/hooks/useAnswerChoiceRipples';
import { useGenderedTranslations } from '@/src/hooks/useGenderedTranslations';
import { useResolvedBackgroundImage } from '@/src/hooks/useResolvedBackgroundImage';
import { useScheduledTimeouts } from '@/src/hooks/useScheduledTimeouts';
import { useSkipStoryPacing } from '@/src/hooks/useSkipStoryPacing';
import type { GenderedContent } from '@/src/lib/gender';
import { resolveGenderedString } from '@/src/lib/gender';
import {
  DEFAULT_STAGE_SHELL,
  stageConfig,
} from '@/src/lib/story/stageUiConfig';
import {
  answerChoiceShellClassName,
  scheduleAnswerChoiceExit,
} from '@/src/lib/ui/answerChoiceInteraction';

import AnswerChoiceRippleSpans from './ui/AnswerChoiceRippleSpans';
import AnswerOption from './ui/AnswerOption';
import ProgressDots from './ui/ProgressDots';
import StageTextSurface from './ui/StageTextSurface';

interface EvaluationOption {
  text: GenderedContent<string>;
  value: string;
}

interface EvaluationQuestion {
  id: number;
  question: string;
  options: EvaluationOption[];
}

/** Hold after the last answer's exit before leaving the evaluation. */
const FINAL_ANSWER_HOLD_MS = 1500;

const EVALUATION_STEP_IDS: StepId[] = [
  CharacterEvaluationStepId.Q1,
  CharacterEvaluationStepId.Q2,
  CharacterEvaluationStepId.Q3,
];

function questionIndexFromStepId(stepId: StepId | null): number {
  if (!stepId) return 0;
  const index = EVALUATION_STEP_IDS.indexOf(stepId);
  return index >= 0 ? index : 0;
}

export default function CharacterEvaluation() {
  const {
    completeStage,
    mergeAnswers,
    answers: existingAnswers = {},
  } = useStoryFlow();
  const { currentStepId, navigateToStage } = useNavigation();
  const { allowsHeavyEffects } = useGpuEffects();
  const skipPacing = useSkipStoryPacing();
  const schedule = useScheduledTimeouts();
  const { ripples, createRipple, clearRipples } =
    useAnswerChoiceRipples<number>(schedule);

  const { raw, gender } = useGenderedTranslations('character-evaluation');
  const questions = raw('questions') as EvaluationQuestion[];
  const currentQuestion = questionIndexFromStepId(currentStepId);
  const [answers, setAnswers] =
    useState<Record<string, string>>(existingAnswers);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [showContent, setShowContent] = useState(true);
  const [selectedOptionIndex, setSelectedOptionIndex] = useState<number | null>(
    null,
  );
  const [nonSelectedFading, setNonSelectedFading] = useState(false);
  const answeringRef = useRef(false);

  useEffect(() => {
    setIsTransitioning(false);
    setShowContent(true);
    setNonSelectedFading(false);
    setSelectedOptionIndex(null);
    clearRipples();
    answeringRef.current = false;
  }, [currentQuestion, clearRipples]);

  const handleAnswer = (
    value: string,
    event: MouseEvent<HTMLButtonElement>,
    optionIndex: number,
  ) => {
    if (answeringRef.current) return;
    answeringRef.current = true;

    const questionId = `q${questions[currentQuestion].id}`;
    const newAnswers = { ...answers, [questionId]: value };
    setAnswers(newAnswers);
    // Persist immediately so later stages (and nav jumps) can read evaluation answers.
    mergeAnswers({ [questionId]: value });

    const goNext = () => {
      if (currentQuestion < questions.length - 1) {
        const nextStepId = EVALUATION_STEP_IDS[currentQuestion + 1];
        clearRipples();
        answeringRef.current = false;
        navigateToStage(StageId.Evaluation, nextStepId);
      } else if (skipPacing) {
        completeStage(StageId.Evaluation, newAnswers);
      } else {
        schedule(() => {
          completeStage(StageId.Evaluation, newAnswers);
        }, FINAL_ANSWER_HOLD_MS);
      }
    };

    if (skipPacing) {
      goNext();
      return;
    }

    createRipple(event, optionIndex);
    setSelectedOptionIndex(optionIndex);
    setNonSelectedFading(true);

    scheduleAnswerChoiceExit(
      schedule,
      () => {
        setIsTransitioning(true);
        setShowContent(false);
      },
      goNext,
    );
  };

  const {
    backgroundImage: backgroundImageConfig,
    opacity = DEFAULT_STAGE_SHELL.opacity,
    gradientOverlayClasses = [],
  } = stageConfig[StageId.Evaluation];
  const backgroundImage = useResolvedBackgroundImage(backgroundImageConfig);

  return (
    <div className="h-full min-h-0 relative bg-black overflow-y-auto overscroll-y-contain">
      {backgroundImage && (
        <div className="pointer-events-none fixed inset-0 z-0">
          <div
            className="absolute inset-0 bg-cover bg-center bg-no-repeat"
            style={{
              backgroundImage: `url('${backgroundImage}')`,
              opacity: opacity,
            }}
          />
        </div>
      )}

      {allowsHeavyEffects && (
        <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
          <div className="absolute top-1/4 left-1/4 w-48 h-48 md:w-96 md:h-96 bg-gray-400/10 rounded-full blur-3xl animate-pulse animate-glow" />
          <div className="absolute bottom-1/4 right-1/4 w-48 h-48 md:w-96 md:h-96 bg-gray-400/10 rounded-full blur-3xl animate-pulse animate-glow delay-1000" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 md:w-[600px] md:h-[600px] bg-gray-500/5 rounded-full blur-3xl animate-float" />
        </div>
      )}

      {/* Same overlays the pill transition paints, so its last frame matches. */}
      <div className="pointer-events-none fixed inset-0 z-0">
        {gradientOverlayClasses.map((overlayClassName) => (
          <div key={overlayClassName} className={overlayClassName} />
        ))}
      </div>

      <div className="relative z-10 flex min-h-full w-full items-center justify-center p-4 md:p-8">
        <div className="max-w-4xl mx-auto w-full">
          <div className="mb-8 md:mb-16">
            <ProgressDots current={currentQuestion} total={questions.length} />
          </div>

          <div
            className={`text-center space-y-12 ${answerChoiceShellClassName(
              isTransitioning,
              showContent,
            )}`}
          >
            <StageTextSurface
              stage={StageId.Evaluation}
              surface={allowsHeavyEffects ? undefined : 'backdrop'}
              contentClassName={
                allowsHeavyEffects ? 'p-6 md:p-10' : 'relative p-6 md:p-10'
              }
            >
              <div className="relative">
                <h1
                  className={`${STORY_STAGE_TEXT_SIZE_CLASS.lg} text-gray-200 leading-relaxed max-w-3xl mx-auto relative z-10 drop-shadow-lg`}
                >
                  {questions[currentQuestion].question}
                </h1>
                {allowsHeavyEffects && (
                  <div className="absolute inset-0 blur-2xl opacity-20 bg-gray-400/30 -z-0" />
                )}
              </div>
            </StageTextSurface>

            <div className="space-y-6 max-w-3xl mx-auto">
              {questions[currentQuestion].options.map((option, index) => {
                const isSelected = selectedOptionIndex === index;
                const shouldFade = nonSelectedFading && !isSelected;
                const shouldFadeOut = isTransitioning && isSelected;

                return (
                  <AnswerOption
                    key={index}
                    text={resolveGenderedString(option.text, gender)}
                    onClick={(e) => handleAnswer(option.value, e, index)}
                    isSelected={isSelected}
                    isDisabled={nonSelectedFading || isTransitioning}
                    index={index}
                    entranceAnimation
                    shouldFade={shouldFade}
                    shouldFadeOut={shouldFadeOut}
                  >
                    <AnswerChoiceRippleSpans
                      ripples={ripples[String(index)] ?? []}
                    />
                  </AnswerOption>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
