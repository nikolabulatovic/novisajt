'use client';

import { useRef, useState } from 'react';

import { useTranslations } from 'next-intl';

import {
  STORY_STAGE_TEXT_PADDING_CLASS,
  STORY_STAGE_TEXT_SIZE_CLASS,
  STORY_STAGE_TEXT_TONE_CLASS,
} from '@/src/constants/storyStageTokens';
import { StageId } from '@/src/contexts/NavigationContext';
import { useStoryFlow } from '@/src/contexts/StoryFlowContext';
import { useResolvedBackgroundImage } from '@/src/hooks/useResolvedBackgroundImage';
import { useScheduledTimeouts } from '@/src/hooks/useScheduledTimeouts';
import { useSkipStoryPacing } from '@/src/hooks/useSkipStoryPacing';
import type { PillOrigin } from '@/src/lib/pillOrigin';
import {
  DEFAULT_STAGE_BODY,
  DEFAULT_STAGE_SHELL,
  DEFAULT_STORY_UI,
  stageConfig,
} from '@/src/lib/story/stageUiConfig';

import AnimatedText from './ui/AnimatedText';
import AnswerReveal from './ui/AnswerReveal';
import ContentContainer from './ui/ContentContainer';
import NextButton from './ui/NextButton';
import PageContainer from './ui/PageContainer';
import StageTextSurface from './ui/StageTextSurface';

/** Pause between the pill press and the final message fading in. */
const FINAL_MESSAGE_DELAY_MS = 500;

/** How long the final message holds before the stage completes. */
const FINAL_MESSAGE_HOLD_MS = 3000;

export default function SpasaStory() {
  const t = useTranslations(StageId.SpasaStory);
  const { completeStage } = useStoryFlow();
  const skipPacing = useSkipStoryPacing();
  const schedule = useScheduledTimeouts();
  const [showButton, setShowButton] = useState(false);
  const [showFinalMessage, setShowFinalMessage] = useState(false);
  const [finalMessageVisible, setFinalMessageVisible] = useState(false);
  const pillOriginRef = useRef<PillOrigin | null>(null);
  const intro = t.raw('intro') as string[];

  const cfg = stageConfig[StageId.SpasaStory];
  const body = cfg.body;
  const ui = cfg.additionalUiConfig;
  const backgroundImage = useResolvedBackgroundImage(cfg.backgroundImage);

  const handleContinue = (origin?: PillOrigin) => {
    if (showFinalMessage) return;
    if (origin) {
      pillOriginRef.current = origin;
    }
    setShowFinalMessage(true);
    setShowButton(false);

    const leave = () =>
      completeStage(
        StageId.SpasaStory,
        undefined,
        pillOriginRef.current ?? undefined,
      );

    if (skipPacing) {
      setFinalMessageVisible(true);
      leave();
      return;
    }

    schedule(() => {
      setFinalMessageVisible(true);
      schedule(leave, FINAL_MESSAGE_HOLD_MS);
    }, FINAL_MESSAGE_DELAY_MS);
  };

  const backdropProps = {
    backdropType: ui?.backdropType,
    backdropOpacity: ui?.backdropOpacity,
    backdropFade: ui?.backdropFade,
    backdropColor: ui?.backdropColor,
  };

  return (
    <PageContainer
      backgroundImage={backgroundImage}
      backgroundImageOpacity={cfg.opacity ?? DEFAULT_STAGE_SHELL.opacity}
      backgroundWash={cfg.backgroundWash ?? DEFAULT_STAGE_SHELL.backgroundWash}
      maxWidth={ui?.maxWidth ?? DEFAULT_STORY_UI.maxWidth}
      scrollMode={cfg.scrollMode ?? DEFAULT_STAGE_SHELL.scrollMode}
    >
      {!showFinalMessage ? (
        <ContentContainer
          spacing={ui?.contentSpacing ?? DEFAULT_STORY_UI.contentSpacing}
        >
          <StageTextSurface
            stage={StageId.SpasaStory}
            contentClassName={
              STORY_STAGE_TEXT_PADDING_CLASS[
                ui?.textPadding ?? DEFAULT_STORY_UI.textPadding
              ]
            }
            {...backdropProps}
          >
            <AnimatedText
              text={intro}
              speed={body?.speed ?? DEFAULT_STAGE_BODY.speed}
              delayAfterComplete={
                body?.delayAfterComplete ??
                DEFAULT_STAGE_BODY.delayAfterComplete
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
              onComplete={() => setShowButton(true)}
            />
          </StageTextSurface>

          {/* Same reveal as every other story pill (D-013). */}
          <AnswerReveal show={showButton}>
            <NextButton
              onClick={handleContinue}
              label={t('next')}
              show={showButton}
            />
          </AnswerReveal>
        </ContentContainer>
      ) : (
        <div
          className={`text-center transition-opacity duration-1000 relative ${
            finalMessageVisible ? 'opacity-100' : 'opacity-0'
          }`}
        >
          <StageTextSurface
            stage={StageId.SpasaStory}
            contentClassName="relative px-6 py-10 md:px-10 md:py-14"
            {...backdropProps}
          >
            {/* One step up from the body scale: this is the stage's closing line. */}
            <p
              className={`${STORY_STAGE_TEXT_SIZE_CLASS.lg} font-light text-gray-200 leading-relaxed relative z-10`}
            >
              {t('finalMessage')}
            </p>
          </StageTextSurface>
        </div>
      )}
    </PageContainer>
  );
}
