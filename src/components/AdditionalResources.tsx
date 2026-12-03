'use client';

import { useTranslations } from 'next-intl';

import {
  STORY_STAGE_TEXT_PADDING_CLASS,
  STORY_STAGE_TEXT_SIZE_CLASS,
} from '@/src/constants/storyStageTokens';
import { StageId } from '@/src/contexts/NavigationContext';
import { useStoryFlow } from '@/src/contexts/StoryFlowContext';
import { useResolvedBackgroundImage } from '@/src/hooks/useResolvedBackgroundImage';
import { mapLocalizedAnswerOptions } from '@/src/lib/mapLocalizedAnswerOptions';
import {
  DEFAULT_STAGE_BODY,
  DEFAULT_STAGE_SHELL,
  DEFAULT_STORY_UI,
  stageConfig,
} from '@/src/lib/story/stageUiConfig';

import AnswerOptions from './ui/AnswerOptions';
import ContentContainer from './ui/ContentContainer';
import PageContainer from './ui/PageContainer';
import ResourceAccordion, {
  type ResourceAccordionItem,
} from './ui/ResourceAccordion';
import StageTextSurface from './ui/StageTextSurface';

export default function AdditionalResources() {
  const t = useTranslations(StageId.AdditionalResources);
  const { completeStage } = useStoryFlow();
  const stageCfg = stageConfig[StageId.AdditionalResources];
  const {
    backgroundImage: backgroundImageConfig,
    opacity = DEFAULT_STAGE_SHELL.opacity,
  } = stageCfg;
  const ui = stageCfg.additionalUiConfig;
  const backgroundImage = useResolvedBackgroundImage(backgroundImageConfig);
  const items = t.raw('items') as ResourceAccordionItem[];

  return (
    <PageContainer
      backgroundImage={backgroundImage}
      backgroundImageOpacity={opacity}
      maxWidth={ui?.maxWidth ?? DEFAULT_STORY_UI.maxWidth}
      scrollMode={stageCfg.scrollMode ?? DEFAULT_STAGE_SHELL.scrollMode}
    >
      <ContentContainer
        spacing={ui?.contentSpacing ?? DEFAULT_STORY_UI.contentSpacing}
      >
        <StageTextSurface
          stage={StageId.AdditionalResources}
          contentClassName={
            STORY_STAGE_TEXT_PADDING_CLASS[
              ui?.textPadding ?? DEFAULT_STORY_UI.textPadding
            ]
          }
        >
          <p
            className={`text-center ${
              STORY_STAGE_TEXT_SIZE_CLASS[
                stageCfg.body?.textSize ?? DEFAULT_STAGE_BODY.textSize
              ]
            } font-medium leading-relaxed text-gray-200`}
          >
            {t('intro')}
          </p>
        </StageTextSurface>

        <ResourceAccordion items={items} linkLabel={t('linkLabel')} />

        <AnswerOptions
          options={mapLocalizedAnswerOptions(stageCfg.answerOptions!, t)}
          onSelect={(answerId) =>
            completeStage(StageId.AdditionalResources, answerId)
          }
        />
      </ContentContainer>
    </PageContainer>
  );
}
