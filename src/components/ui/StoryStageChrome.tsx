'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';

import type { Stage } from '@/src/contexts/NavigationContext';
import { useNavigation } from '@/src/contexts/NavigationContext';
import { useStoryFlow } from '@/src/contexts/StoryFlowContext';
import { useGenderedTranslations } from '@/src/hooks/useGenderedTranslations';
import { useResolvedBackgroundImage } from '@/src/hooks/useResolvedBackgroundImage';
import { useSkipStoryPacing } from '@/src/hooks/useSkipStoryPacing';
import { resolveGenderedContent } from '@/src/lib/gender';
import {
  type AnimatedTextBlock,
  isAnimatedTextBlock,
  resolveAnimatedTextGender,
} from '@/src/lib/i18n/animatedText';
import {
  type StoryTextItem,
  isStoryTextItemArray,
  resolveStoryTextItems,
} from '@/src/lib/story/conditionalText';
import {
  DEFAULT_STAGE_BODY,
  DEFAULT_STAGE_SHELL,
  DEFAULT_STORY_UI,
  resolveStepNextInteraction,
  stageConfig,
} from '@/src/lib/story/stageUiConfig';
import {
  ANSWER_IDLE_SHELL_STATE,
  answerChoiceShellFadeOnlyClassName,
} from '@/src/lib/ui/answerChoiceInteraction';

import {
  STORY_STAGE_SURFACE_FRAME_CLASS,
  STORY_STAGE_TEXT_PADDING_CLASS,
  STORY_STAGE_TEXT_TONE_CLASS,
} from '../../constants/storyStageTokens';
import AnimatedText from './AnimatedText';
import ContentContainer from './ContentContainer';
import FeedbackFormLink from './FeedbackFormLink';
import PageContainer from './PageContainer';
import StageTextSurface from './StageTextSurface';
import StageVideo from './StageVideo';
import StoryStageNextInteraction from './StoryStageNextInteraction';

const ANSWER_SHELL_STACK_GAP: Record<'sm' | 'md' | 'lg', string> = {
  sm: 'space-y-4',
  md: 'space-y-8',
  lg: 'space-y-10',
};

type MessageStep = {
  id: string;
  text?: AnimatedTextBlock | StoryTextItem[];
  warning?: string;
  /** Accessible name for the step's video (see `StageStepConfig.video`). */
  videoLabel?: string;
};

function hasBodyCopy(
  text: string[] | AnimatedTextBlock | StoryTextItem[],
): boolean {
  if (Array.isArray(text)) return text.length > 0;
  return true;
}

export interface StoryStageChromeProps {
  stage: Stage;
}

/** Config-driven default stage renderer (body + next interaction). */
export default function StoryStageChrome({ stage }: StoryStageChromeProps) {
  const cfg = stageConfig[stage];
  const body = cfg.body;
  const ui = cfg.additionalUiConfig;
  const bodyTextKey = body?.textKey ?? DEFAULT_STAGE_BODY.textKey;
  const { currentStepId } = useNavigation();
  const { answers } = useStoryFlow();
  const { raw: rawBody, gender } = useGenderedTranslations(
    cfg.translationNamespace ?? stage,
  );

  const configuredSteps = cfg.steps;
  const activeStepId =
    (currentStepId &&
      configuredSteps?.some((step) => step.id === currentStepId) &&
      currentStepId) ||
    configuredSteps?.[0]?.id;

  const activeMessageStep = useMemo(() => {
    if (!configuredSteps?.length || !activeStepId) return undefined;
    return (rawBody('steps') as MessageStep[] | undefined)?.find(
      (step) => step.id === activeStepId,
    );
  }, [activeStepId, configuredSteps, rawBody]);

  const bodyText = useMemo(() => {
    let text: string[] | AnimatedTextBlock | StoryTextItem[];
    if (!configuredSteps?.length || !activeStepId) {
      text = rawBody(bodyTextKey) as
        | string[]
        | AnimatedTextBlock
        | StoryTextItem[];
    } else if (activeMessageStep && !('text' in activeMessageStep)) {
      // Pill-only steps may omit `text` — don't fall back to a stage-level key.
      text = [];
    } else {
      text =
        activeMessageStep?.text ??
        (rawBody(bodyTextKey) as
          | string[]
          | AnimatedTextBlock
          | StoryTextItem[]);
    }

    if (isStoryTextItemArray(text)) {
      return resolveStoryTextItems(text, answers, gender);
    }

    if (isAnimatedTextBlock(text)) {
      return resolveAnimatedTextGender(text, gender);
    }

    return text;
  }, [
    activeMessageStep,
    activeStepId,
    answers,
    bodyTextKey,
    configuredSteps,
    gender,
    rawBody,
  ]);

  const [nextInteraction, setNextInteractionVisible] = useState(false);
  const [answerShellState, setAnswerShellState] = useState(() => ({
    ...ANSWER_IDLE_SHELL_STATE,
  }));

  const wrapsAnswerShell =
    resolveStepNextInteraction(cfg, activeStepId) === 'answer';
  const contentSpacing = ui?.contentSpacing ?? DEFAULT_STORY_UI.contentSpacing;
  const skipPacing = useSkipStoryPacing();
  const showBody = hasBodyCopy(bodyText);
  const stepWarning = activeMessageStep?.warning;

  useEffect(() => {
    // Skip pacing / no body copy: show answers/next immediately.
    setNextInteractionVisible(skipPacing || !showBody);
  }, [stage, activeStepId, skipPacing, showBody]);

  useEffect(() => {
    setAnswerShellState({ ...ANSWER_IDLE_SHELL_STATE });
  }, [stage, activeStepId]);

  const revealNextInteraction = useCallback(
    () => setNextInteractionVisible(true),
    [],
  );

  const activeStepConfig = configuredSteps?.find(
    (step) => step.id === activeStepId,
  );
  const stepBackdrop = activeStepConfig?.backdrop;
  const backgroundImage = useResolvedBackgroundImage(
    activeStepConfig?.backgroundImage ?? cfg.backgroundImage,
  );
  const backgroundImageOpacity =
    activeStepConfig?.opacity ?? cfg.opacity ?? DEFAULT_STAGE_SHELL.opacity;
  const backgroundImagePosition =
    (activeStepConfig?.backgroundPosition != null
      ? resolveGenderedContent(activeStepConfig.backgroundPosition, gender)
      : undefined) ??
    cfg.backgroundPosition ??
    DEFAULT_STAGE_SHELL.backgroundPosition;
  const backgroundImagePositionMd = cfg.backgroundPositionMd;
  const backgroundImagePositionSm = cfg.backgroundPositionSm;

  const stackGapClass = ANSWER_SHELL_STACK_GAP[contentSpacing];

  const storyBody = (
    <>
      {showBody ? (
        <StageTextSurface
          stage={stage}
          surface={activeStepConfig?.textSurface ?? cfg.textSurface}
          glassVariant={cfg.glassVariant}
          className={
            STORY_STAGE_SURFACE_FRAME_CLASS[
              ui?.textSurfaceFrame ?? DEFAULT_STORY_UI.textSurfaceFrame
            ]
          }
          contentClassName={
            STORY_STAGE_TEXT_PADDING_CLASS[
              ui?.textPadding ?? DEFAULT_STORY_UI.textPadding
            ]
          }
          backdropType={stepBackdrop?.backdropType ?? ui?.backdropType}
          backdropOpacity={stepBackdrop?.backdropOpacity ?? ui?.backdropOpacity}
          backdropFade={stepBackdrop?.backdropFade ?? ui?.backdropFade}
          backdropColor={stepBackdrop?.backdropColor ?? ui?.backdropColor}
        >
          <AnimatedText
            key={
              Array.isArray(bodyText) &&
              bodyText.every((item) => typeof item === 'string')
                ? `${activeStepId ?? stage}:${bodyText.join('\0')}`
                : (activeStepId ?? stage)
            }
            text={bodyText}
            speed={body?.speed ?? DEFAULT_STAGE_BODY.speed}
            delayAfterComplete={
              body?.delayAfterComplete ?? DEFAULT_STAGE_BODY.delayAfterComplete
            }
            textSize={body?.textSize ?? DEFAULT_STAGE_BODY.textSize}
            alignment={body?.alignment ?? DEFAULT_STAGE_BODY.alignment}
            wordTransitionDuration={
              body?.wordTransitionDuration ??
              DEFAULT_STAGE_BODY.wordTransitionDuration
            }
            className={
              STORY_STAGE_TEXT_TONE_CLASS[
                body?.textTone ?? DEFAULT_STAGE_BODY.textTone
              ]
            }
            onComplete={revealNextInteraction}
          />
          {stepWarning ? (
            <p
              className={`mt-4 text-center text-sm sm:text-base md:text-lg font-light text-gray-400 transition-opacity duration-500 ${
                nextInteraction ? 'opacity-100' : 'opacity-0'
              }`}
            >
              {stepWarning}
            </p>
          ) : null}
        </StageTextSurface>
      ) : null}
      {activeStepConfig?.video ? (
        <StageVideo
          key={activeStepConfig.video.src}
          src={activeStepConfig.video.src}
          label={activeMessageStep?.videoLabel ?? ''}
        />
      ) : null}
      <StoryStageNextInteraction
        stage={stage}
        stepId={activeStepId}
        visible={nextInteraction}
        onAnswerChoiceShellChange={
          wrapsAnswerShell ? setAnswerShellState : undefined
        }
      />
    </>
  );

  return (
    <PageContainer
      backgroundImage={backgroundImage}
      backgroundImageOpacity={backgroundImageOpacity}
      backgroundImagePosition={backgroundImagePosition}
      backgroundImagePositionMd={backgroundImagePositionMd}
      backgroundImagePositionSm={backgroundImagePositionSm}
      backgroundWash={cfg.backgroundWash ?? DEFAULT_STAGE_SHELL.backgroundWash}
      maxWidth={ui?.maxWidth ?? DEFAULT_STORY_UI.maxWidth}
      showBackgroundEffects={
        cfg.showBackgroundEffects ?? DEFAULT_STAGE_SHELL.showBackgroundEffects
      }
      scrollMode={cfg.scrollMode ?? DEFAULT_STAGE_SHELL.scrollMode}
    >
      <ContentContainer
        spacing={contentSpacing}
        align={ui?.contentAlign ?? DEFAULT_STORY_UI.contentAlign}
      >
        {wrapsAnswerShell ? (
          <div
            className={`${stackGapClass} ${answerChoiceShellFadeOnlyClassName(
              answerShellState.isTransitioning,
              answerShellState.showContent,
            )}`}
          >
            {storyBody}
          </div>
        ) : (
          storyBody
        )}
      </ContentContainer>
      <FeedbackFormLink
        stage={stage}
        visible={nextInteraction}
        className="mt-6"
      />
    </PageContainer>
  );
}
