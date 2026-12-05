'use client';

import { useEffect, useRef, useState } from 'react';

import { useLocale } from 'next-intl';

import { STORY_STAGE_TEXT_TONE_CLASS } from '@/src/constants/storyStageTokens';
import { StageId, useNavigation } from '@/src/contexts/NavigationContext';
import { useStoryFlow } from '@/src/contexts/StoryFlowContext';
import { useGenderedTranslations } from '@/src/hooks/useGenderedTranslations';
import { useResolvedBackgroundImage } from '@/src/hooks/useResolvedBackgroundImage';
import { useScheduledTimeouts } from '@/src/hooks/useScheduledTimeouts';
import { useShareUrl } from '@/src/hooks/useShareUrl';
import { useSkipStoryPacing } from '@/src/hooks/useSkipStoryPacing';
import { useTracking } from '@/src/hooks/useTracking';
import { AnswerId } from '@/src/lib/answerIds';
import type { GenderedContent } from '@/src/lib/gender';
import { resolveGenderedStringList } from '@/src/lib/gender';
import {
  DEFAULT_STAGE_BODY,
  DEFAULT_STAGE_SHELL,
  DEFAULT_STORY_UI,
  stageConfig,
} from '@/src/lib/story/stageUiConfig';
import type { CommunityType, FollowChannel } from '@/src/lib/tracking';
import {
  ANSWER_IDLE_SHELL_STATE,
  answerChoiceShellFadeOnlyClassName,
} from '@/src/lib/ui/answerChoiceInteraction';

import JoinUsShareActions from './JoinUsShareActions';
import AnimatedText from './ui/AnimatedText';
import AnswerOptions from './ui/AnswerOptions';
import AnswerReveal from './ui/AnswerReveal';
import ContentContainer from './ui/ContentContainer';
import FeedbackFormLink from './ui/FeedbackFormLink';
import PageContainer from './ui/PageContainer';
import ProgressDots from './ui/ProgressDots';
import {
  DiscordBadge,
  FacebookBadge,
  InstagramBadge,
  TelegramBadge,
  TikTokBadge,
  WhatsAppBadge,
} from './ui/SocialBrandBadges';
import StageTextSurface from './ui/StageTextSurface';

const groupButtonClassName =
  'cursor-pointer group text-center transition-transform duration-300';

/** Fade between Želim/Ne and the action icons (text stays). */
const INTERACTION_FADE_MS = 700;

/** Delay after icons start fading in before Dalje appears. */
const CONTINUE_REVEAL_AFTER_ACTIONS_MS = 800;

/** Delay after community groups appear before the exit Dalje appears. */
const EXIT_CONTINUE_REVEAL_AFTER_GROUPS_MS = 800;

/** One tick so just-shown icons start from opacity 0 before fading in. */
const FADE_START_TICK_MS = 50;

const SAZNAJ_HOME_URL = 'https://saznaj.rs';

const JOIN_GROUP_LINKS = {
  sr: {
    whatsapp: 'https://chat.whatsapp.com/BaCslglrbcQDYTXViNHK7U',
    discord: 'https://discord.gg/PZHy3bBKd3',
    telegram: 'https://t.me/+5iq0YpIQuA03YTM8',
  },
  en: {
    whatsapp: 'https://chat.whatsapp.com/Lfm8M8VOI0k7luS4ngadtr',
    // TODO: own English invite; the old one (378mPqEV7) expired.
    discord: 'https://discord.gg/PZHy3bBKd3',
    telegram: 'https://t.me/+-Kv3m896zp42ZDBk',
  },
} as const satisfies Record<'sr' | 'en', Record<CommunityType, string>>;

type JoinUsActionStep = {
  id: 'follow' | 'share';
  text: GenderedContent<string[]>;
  options: { yes: string; no: string };
  actions: Record<string, string>;
  /** Share step: text sent along with the link. */
  message?: string;
  /** Share step: copy button label right after copying. */
  copied?: string;
};

type JoinUsCommunityStep = {
  id: 'community';
  intro: GenderedContent<string[]>;
  groupsHeading: string;
};

type JoinUsStep = JoinUsActionStep | JoinUsCommunityStep;

function isCommunityStep(step: JoinUsStep): step is JoinUsCommunityStep {
  return step.id === 'community';
}

/** Same profiles for both locales. */
const FOLLOW_LINKS = {
  instagram: 'https://www.instagram.com/sadaznas/',
  facebook: 'https://www.facebook.com/sadaznasfb',
  tiktok: 'https://www.tiktok.com/@sadaznastt',
} as const satisfies Record<FollowChannel, string>;

const FOLLOW_BADGES = {
  instagram: InstagramBadge,
  facebook: FacebookBadge,
  tiktok: TikTokBadge,
} as const satisfies Record<FollowChannel, typeof InstagramBadge>;

function isFollowChannel(id: string): id is FollowChannel {
  return Object.hasOwn(FOLLOW_LINKS, id);
}

/** Same size and hover as the share step's icons (JoinUsShareActions). */
const followIconClassName =
  'h-12 w-12 sm:h-14 sm:w-14 object-contain drop-shadow-md transition-transform duration-300 group-hover:scale-110';

function FollowAction({
  channel,
  label,
}: {
  channel: FollowChannel;
  label: string;
}) {
  const Badge = FOLLOW_BADGES[channel];
  return (
    <div className="flex flex-col items-center gap-2 text-center">
      <Badge className={followIconClassName} />
      <span className="text-sm sm:text-base font-medium tracking-wide text-gray-200">
        {label}
      </span>
    </div>
  );
}

export default function JoinUs() {
  const locale = useLocale();
  const shareUrl = useShareUrl(locale);
  const { t, raw, gender } = useGenderedTranslations(StageId.JoinUs);
  const { currentStepId, navigateToStage } = useNavigation();
  const { trackCommunityCtaClicked, trackShareClicked, trackFollowClicked } =
    useTracking();
  // Answers go through the story flow only, like every other stage.
  const { trackAnswerSelected } = useStoryFlow();
  const schedule = useScheduledTimeouts();
  // `?anim=0` / `?test=1`: no waits, no fades.
  const skipPacing = useSkipStoryPacing();
  const fadeMs = skipPacing ? 0 : INTERACTION_FADE_MS;
  const answeringRef = useRef(false);

  const steps = raw('steps') as JoinUsStep[];
  const currentStep = (() => {
    if (!currentStepId) return 0;
    const index = steps.findIndex((entry) => entry.id === currentStepId);
    return index >= 0 ? index : 0;
  })();
  const [showGroups, setShowGroups] = useState(false);
  const [showAnswers, setShowAnswers] = useState(false);
  const [answersReady, setAnswersReady] = useState(false);
  const [showActions, setShowActions] = useState(false);
  const [actionsVisible, setActionsVisible] = useState(false);
  const [showContinue, setShowContinue] = useState(false);
  const [showExitContinue, setShowExitContinue] = useState(false);
  const [shellState, setShellState] = useState(() => ({
    ...ANSWER_IDLE_SHELL_STATE,
  }));

  const step = steps[currentStep];
  const cfg = stageConfig[StageId.JoinUs];
  const {
    backgroundImage: backgroundImageConfig,
    opacity = DEFAULT_STAGE_SHELL.opacity,
    backgroundWash = DEFAULT_STAGE_SHELL.backgroundWash,
  } = cfg;
  const backgroundImage = useResolvedBackgroundImage(backgroundImageConfig);
  const ui = cfg.additionalUiConfig;
  const textToneClass =
    STORY_STAGE_TEXT_TONE_CLASS[
      cfg.body?.textTone ?? DEFAULT_STAGE_BODY.textTone
    ] || 'text-gray-200';
  const joinLinks =
    locale in JOIN_GROUP_LINKS
      ? JOIN_GROUP_LINKS[locale as keyof typeof JOIN_GROUP_LINKS]
      : JOIN_GROUP_LINKS.sr;

  useEffect(() => {
    setShowAnswers(false);
    setAnswersReady(false);
    setShowActions(false);
    setActionsVisible(false);
    setShowContinue(false);
    setShowExitContinue(false);
    setShowGroups(false);
    setShellState({ ...ANSWER_IDLE_SHELL_STATE });
    answeringRef.current = false;
  }, [currentStep]);

  useEffect(() => {
    if (!showGroups) {
      setShowExitContinue(false);
      return;
    }
    const exitContinueId = window.setTimeout(
      () => {
        setShowExitContinue(true);
      },
      skipPacing ? 0 : EXIT_CONTINUE_REVEAL_AFTER_GROUPS_MS,
    );
    return () => {
      window.clearTimeout(exitContinueId);
    };
  }, [showGroups, skipPacing]);

  useEffect(() => {
    if (!showActions) {
      setActionsVisible(false);
      setShowContinue(false);
      return;
    }
    const fadeInId = window.setTimeout(
      () => {
        setActionsVisible(true);
      },
      skipPacing ? 0 : FADE_START_TICK_MS,
    );
    const continueId = window.setTimeout(
      () => {
        setShowContinue(true);
      },
      skipPacing ? 0 : FADE_START_TICK_MS + CONTINUE_REVEAL_AFTER_ACTIONS_MS,
    );
    return () => {
      window.clearTimeout(fadeInId);
      window.clearTimeout(continueId);
    };
  }, [showActions, skipPacing]);

  const goToNextStep = (answerKey: string) => {
    if (answeringRef.current) return;
    answeringRef.current = true;

    const stepId = step.id;
    trackAnswerSelected(StageId.JoinUs, `${stepId}:${answerKey}`);

    // AnswerOptions already faded the shell.
    if (currentStep < steps.length - 1) {
      const nextStepId = steps[currentStep + 1].id;
      // Reset with the step change: the [currentStep] effect runs one frame
      // late, and the next step's icons would show for that frame.
      setShowAnswers(false);
      setAnswersReady(false);
      setShowActions(false);
      setActionsVisible(false);
      setShowContinue(false);
      setShellState({ isTransitioning: false, showContent: false });
      navigateToStage(StageId.JoinUs, nextStepId);
      schedule(() => {
        setShellState({ ...ANSWER_IDLE_SHELL_STATE });
        answeringRef.current = false;
      }, 50);
      return;
    }

    answeringRef.current = false;
  };

  const goToSaznajHome = (answerKey: string) => {
    if (answeringRef.current) return;
    answeringRef.current = true;

    trackAnswerSelected(StageId.JoinUs, `community:${answerKey}`);
    window.location.assign(SAZNAJ_HOME_URL);
  };

  const handleActionAnswer = (answerId: string) => {
    if (answerId === AnswerId.NO) {
      goToNextStep(answerId);
      return;
    }

    // Želim — text stays; answers fade out, then icons fade in, then Dalje.
    trackAnswerSelected(StageId.JoinUs, `${step.id}:${answerId}`);
    setShowAnswers(false);
    schedule(() => {
      setShowActions(true);
    }, fadeMs);
  };

  const communityText = isCommunityStep(step)
    ? [...resolveGenderedStringList(step.intro, gender), step.groupsHeading]
    : [];

  const actionText = !isCommunityStep(step)
    ? resolveGenderedStringList(step.text, gender)
    : [];

  return (
    <PageContainer
      backgroundImage={backgroundImage}
      backgroundImageOpacity={opacity}
      backgroundWash={backgroundWash}
      maxWidth={ui?.maxWidth ?? DEFAULT_STORY_UI.maxWidth}
      scrollMode={cfg.scrollMode ?? DEFAULT_STAGE_SHELL.scrollMode}
    >
      <div className="pointer-events-none fixed inset-x-0 top-5 md:top-8 z-20 flex justify-center px-4 md:px-8">
        <div className="pointer-events-auto w-full max-w-3xl">
          <StageTextSurface
            surface="backdrop"
            backdropOpacity={0.4}
            backdropFade={0.35}
            contentClassName="relative py-2"
          >
            <ProgressDots
              current={currentStep}
              total={steps.length}
              variant="emphasized"
            />
          </StageTextSurface>
        </div>
      </div>

      <ContentContainer
        spacing={ui?.contentSpacing ?? DEFAULT_STORY_UI.contentSpacing}
        className="pt-14 md:pt-16"
      >
        <div
          className={`space-y-8 md:space-y-10 ${answerChoiceShellFadeOnlyClassName(
            shellState.isTransitioning,
            shellState.showContent,
          )}`}
        >
          <StageTextSurface
            stage={StageId.JoinUs}
            contentClassName="relative"
            backdropType={ui?.backdropType}
            backdropOpacity={ui?.backdropOpacity}
            backdropFade={ui?.backdropFade}
            backdropColor={ui?.backdropColor}
          >
            <AnimatedText
              key={step.id}
              text={isCommunityStep(step) ? communityText : actionText}
              speed={cfg.body?.speed ?? DEFAULT_STAGE_BODY.speed}
              delayAfterComplete={
                cfg.body?.delayAfterComplete ??
                DEFAULT_STAGE_BODY.delayAfterComplete
              }
              textSize={cfg.body?.textSize ?? DEFAULT_STAGE_BODY.textSize}
              alignment={cfg.body?.alignment ?? DEFAULT_STAGE_BODY.alignment}
              wordTransitionDuration={
                cfg.body?.wordTransitionDuration ??
                DEFAULT_STAGE_BODY.wordTransitionDuration
              }
              className={textToneClass}
              onComplete={() => {
                if (isCommunityStep(step)) {
                  setShowGroups(true);
                } else {
                  setAnswersReady(true);
                  setShowAnswers(true);
                }
              }}
            />
          </StageTextSurface>

          {/* Keyed by step: a reused node would fade out with the next step's icons inside. */}
          {!isCommunityStep(step) ? (
            <div key={step.id} className="relative">
              {/* Always reserve icons + Dalje height so the copy does not jump. */}
              <div
                className={`space-y-8 md:space-y-10 transition-opacity ease-out ${
                  showActions && actionsVisible
                    ? 'opacity-100'
                    : 'opacity-0 pointer-events-none'
                }`}
                style={{ transitionDuration: `${fadeMs}ms` }}
                aria-hidden={!showActions}
              >
                {step.id === 'share' ? (
                  <JoinUsShareActions
                    url={shareUrl}
                    message={step.message ?? ''}
                    labels={step.actions}
                    copiedLabel={step.copied ?? ''}
                    interactive={showActions}
                    onShare={trackShareClicked}
                  />
                ) : (
                  <div className="grid grid-cols-3 gap-3 sm:gap-5 px-2">
                    {Object.entries(step.actions)
                      .filter((entry): entry is [FollowChannel, string] =>
                        isFollowChannel(entry[0]),
                      )
                      .map(([channel, label]) => (
                        <a
                          key={channel}
                          href={FOLLOW_LINKS[channel]}
                          target="_blank"
                          rel="noopener noreferrer"
                          tabIndex={showActions ? 0 : -1}
                          className={groupButtonClassName}
                          onClick={() => trackFollowClicked(channel)}
                        >
                          <FollowAction channel={channel} label={label} />
                        </a>
                      ))}
                  </div>
                )}

                {/* Shared answer reveal, after CONTINUE_REVEAL_AFTER_ACTIONS_MS (D-016). */}
                <AnswerReveal show={showContinue}>
                  <AnswerOptions
                    key={`${step.id}-continue`}
                    options={[{ id: 'CONTINUE', label: t('next') }]}
                    onSelect={goToNextStep}
                    onAnswerChoiceShellChange={setShellState}
                  />
                </AnswerReveal>
              </div>

              {answersReady && !showActions ? (
                <div
                  className={`absolute inset-0 flex items-start justify-center transition-opacity ease-out ${
                    showAnswers
                      ? 'opacity-100'
                      : 'opacity-0 pointer-events-none'
                  }`}
                  style={{ transitionDuration: `${fadeMs}ms` }}
                >
                  {/* Fade in like every other stage's answers (D-015); the wrapper above only fades them out. */}
                  <AnswerReveal show={answersReady}>
                    <AnswerOptions
                      key={step.id}
                      options={[
                        { id: AnswerId.YES, label: step.options.yes },
                        { id: AnswerId.NO, label: step.options.no },
                      ]}
                      onSelect={handleActionAnswer}
                      onAnswerChoiceShellChange={setShellState}
                      resolveSelectBehavior={(id) =>
                        id === AnswerId.YES ? 'defer' : 'standard'
                      }
                    />
                  </AnswerReveal>
                </div>
              ) : null}
            </div>
          ) : (
            <div key={step.id} className="space-y-8 md:space-y-10">
              {/* Same fade as the follow/share action icons (D-017). */}
              <div
                className={`grid grid-cols-3 gap-3 sm:gap-6 transition-opacity ease-out ${
                  showGroups ? 'opacity-100' : 'opacity-0 pointer-events-none'
                }`}
                style={{ transitionDuration: `${fadeMs}ms` }}
              >
                <a
                  href={joinLinks.whatsapp}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={groupButtonClassName}
                  onClick={() => trackCommunityCtaClicked('whatsapp')}
                >
                  <WhatsAppBadge />
                  <p
                    className={`mt-1 text-base md:text-lg lg:text-xl font-medium tracking-wide ${textToneClass}`}
                  >
                    WhatsApp
                  </p>
                </a>

                <a
                  href={joinLinks.discord}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={groupButtonClassName}
                  onClick={() => trackCommunityCtaClicked('discord')}
                >
                  <DiscordBadge />
                  <p
                    className={`mt-1 text-base md:text-lg lg:text-xl font-medium tracking-wide ${textToneClass}`}
                  >
                    Discord
                  </p>
                </a>

                <a
                  href={joinLinks.telegram}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={groupButtonClassName}
                  onClick={() => trackCommunityCtaClicked('telegram')}
                >
                  <TelegramBadge />
                  <p
                    className={`mt-1 text-base md:text-lg lg:text-xl font-medium tracking-wide ${textToneClass}`}
                  >
                    Telegram
                  </p>
                </a>
              </div>

              {/* Shared answer reveal, after EXIT_CONTINUE_REVEAL_AFTER_GROUPS_MS (D-018). */}
              <AnswerReveal show={showExitContinue}>
                <AnswerOptions
                  key={`${step.id}-exit`}
                  options={[{ id: 'CONTINUE', label: t('next') }]}
                  onSelect={goToSaznajHome}
                  onAnswerChoiceShellChange={setShellState}
                />
              </AnswerReveal>
            </div>
          )}
        </div>
      </ContentContainer>
      <FeedbackFormLink
        stage={StageId.JoinUs}
        // Appears together with the exit "Dalje", as on other stages (D-019).
        visible={showExitContinue}
        className="mt-6"
      />
    </PageContainer>
  );
}
