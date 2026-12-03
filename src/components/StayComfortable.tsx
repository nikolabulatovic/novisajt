'use client';

import { useTranslations } from 'next-intl';

import { STORY_STAGE_TEXT_SIZE_CLASS } from '@/src/constants/storyStageTokens';
import { StageId } from '@/src/contexts/NavigationContext';
import { DEFAULT_STAGE_BODY, stageConfig } from '@/src/lib/story/stageUiConfig';

export default function StayComfortable() {
  const t = useTranslations(StageId.StayComfortable);
  const textSize =
    stageConfig[StageId.StayComfortable].body?.textSize ??
    DEFAULT_STAGE_BODY.textSize;

  return (
    <div className="h-full min-h-0 bg-black flex items-center justify-center p-8 overflow-y-auto overscroll-y-contain">
      <p
        className={`text-white ${STORY_STAGE_TEXT_SIZE_CLASS[textSize]} text-center font-light tracking-wide`}
      >
        {t('message')}
      </p>
    </div>
  );
}
