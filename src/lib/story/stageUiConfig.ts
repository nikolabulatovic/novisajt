import {
  CognitiveDissonanceStepId,
  PersonalAccountabilityStepId,
  Stage,
  StageId,
  type StepId,
  WantToSeeThemStepId,
} from '@/src/contexts/NavigationContext';
import { AnswerId } from '@/src/lib/answerIds';
import {
  type GenderedContent,
  type UserGender,
  resolveGenderedContent,
} from '@/src/lib/gender';
import {
  type DeviceSizedPath,
  type ViewportDevice,
  resolveDeviceSizedPath,
} from '@/src/lib/viewportDevice';

export const NEXT_LABEL = 'next';

/**
 * How narrative text sits on the stage background (forks tune per stage in this file).
 * - `panel` — frosted `GlassPanel` (default when omitted).
 * - `backdrop` — gradient `TextBackdrop` + text (no glass card).
 * - `none` — plain text on the image.
 */
export type StageTextSurfaceMode = 'backdrop' | 'panel' | 'none';
export type StoryStageTextPadding = 'default' | 'intro' | 'explanation';
export type StoryStageSurfaceFrame = 'default' | 'inset-compact';
/** Body copy tone over the stage. Defaults to {@link DEFAULT_STAGE_BODY.textTone}. */
export type StoryStageTextTone = 'light' | 'dark';

export interface StoryStageUiConfig {
  /** Defaults to {@link DEFAULT_STORY_UI.maxWidth}. */
  maxWidth?: 'sm' | 'md' | 'lg' | 'xl' | '2xl' | '3xl' | '4xl';
  /** Defaults to {@link DEFAULT_STORY_UI.contentSpacing}. */
  contentSpacing?: 'sm' | 'md' | 'lg';
  /** Defaults to {@link DEFAULT_STORY_UI.contentAlign}. */
  contentAlign?: 'left' | 'center' | 'right';
  /** Defaults to {@link DEFAULT_STORY_UI.textPadding}. */
  textPadding?: StoryStageTextPadding;
  /** Defaults to {@link DEFAULT_STORY_UI.textSurfaceFrame}. */
  textSurfaceFrame?: StoryStageSurfaceFrame;
  backdropType?: 'linear' | 'radial';
  backdropOpacity?: number;
  backdropFade?: number;
  /** Backdrop gradient color (`#rgb`, `#rrggbb`, or `rgb(r, g, b)`). Defaults to black. */
  backdropColor?: string;
}

export interface StageBodyAnimatedText {
  /** Defaults to {@link DEFAULT_STAGE_BODY.speed}. */
  speed?: number;
  /** Defaults to {@link DEFAULT_STAGE_BODY.delayAfterComplete}. */
  delayAfterComplete?: number;
  /** Translation key for body text. Defaults to {@link DEFAULT_STAGE_BODY.textKey}. */
  textKey?: string;
  /** Defaults to {@link DEFAULT_STAGE_BODY.textSize}. */
  textSize?: 'sm' | 'md' | 'lg' | 'xl';
  /** Defaults to {@link DEFAULT_STAGE_BODY.alignment}. */
  alignment?: 'left' | 'center' | 'right';
  /** Defaults to {@link DEFAULT_STAGE_BODY.wordTransitionDuration}. */
  wordTransitionDuration?: number;
  /** Defaults to {@link DEFAULT_STAGE_BODY.textTone}. */
  textTone?: StoryStageTextTone;
}

/**
 * Calibrated body animation defaults — omit matching fields in `stageConfig.body`.
 * Applied by {@link StoryStageChrome} via `??`.
 */
export const DEFAULT_STAGE_BODY = {
  speed: 120,
  delayAfterComplete: 1000,
  textKey: 'text',
  textSize: 'md' as const,
  alignment: 'center' as const,
  wordTransitionDuration: 3000,
  textTone: 'light' as const,
};

/**
 * Calibrated StoryStage layout defaults — omit matching fields in `additionalUiConfig`.
 * Applied by {@link StoryStageChrome} via `??`.
 */
export const DEFAULT_STORY_UI = {
  maxWidth: 'md' as const,
  contentSpacing: 'lg' as const,
  contentAlign: 'center' as const,
  textPadding: 'default' as const,
  textSurfaceFrame: 'default' as const,
};

/**
 * How tall stages scroll relative to the background.
 * - `content` — image pinned to the viewport; text scrolls over it (default).
 * - `stage` — image and text scroll together.
 */
export type StageScrollMode = 'content' | 'stage';

/** Top-level stage shell defaults applied by {@link StoryStageChrome}. */
export const DEFAULT_STAGE_SHELL = {
  opacity: 0.8,
  backgroundPosition: 'center',
  showBackgroundEffects: false,
  /** Under the dimmed stage image: `black` darkens, `white` lightens. */
  backgroundWash: 'black' as const,
  /** Cinematic fixed backdrop; opt into `stage` per stage when needed. */
  scrollMode: 'content' as StageScrollMode,
};

export interface StageAnswerOptionConfig {
  id: string;
  labelKey: string;
}

export type StageNextInteraction = 'none' | 'pill' | 'answer' | 'external-link';

export interface StageExternalLinkConfig {
  href: string;
  /** Button text; also the image alt text when `imageSrc` is set. */
  labelKey: string;
  /** Show this image (e.g. a logo) as the button instead of the text label. */
  imageSrc?: string;
  /** Optional body copy shown under the link after it reveals. */
  afterLinkKey?: string;
}

export interface StageStepVideoConfig {
  /** Path under `public/` (e.g. `/videos/clip.mp4`). */
  src: string;
}

export interface StageStepConfig {
  id: StepId;
  textKey?: string;
  /** Inline video for this step, shown above the next interaction. */
  video?: StageStepVideoConfig;
  /**
   * Answer choices for this step. When omitted or empty, the step uses the
   * red next pill instead (typical for a final reflection / continue step).
   */
  answerOptions?: StageAnswerOptionConfig[];
  /**
   * When this is a pill step, advance to this step instead of leaving the stage.
   * Use for linear multi-step flows (intro pill → question). Branching pill
   * exits (e.g. WantToSeeThem watch/decline) omit this and use direct transitions.
   */
  nextStepId?: StepId;
  /** Background for this step only; falls back to the stage `backgroundImage`. */
  backgroundImage?: GenderedContent<DeviceSizedPath>;
  /** Opacity for this step only; falls back to the stage `opacity`. */
  opacity?: number;
  /**
   * Object-position for this step's background (optionally per gender);
   * falls back to the stage `backgroundPosition`.
   */
  backgroundPosition?: GenderedContent<string>;
  /** Text chrome for this step only; falls back to the stage `textSurface`. */
  textSurface?: StageTextSurfaceMode;
  /** Backdrop tuning for this step only; falls back to stage `additionalUiConfig`. */
  backdrop?: Pick<
    StoryStageUiConfig,
    'backdropType' | 'backdropOpacity' | 'backdropFade' | 'backdropColor'
  >;
}

interface BaseStageConfig {
  /**
   * Stage background path(s). A string, `{ male, female }`, and/or
   * `{ default, mobile?, tablet? }` (see {@link stageBackground},
   * {@link resolveBackgroundImage}).
   */
  backgroundImage?: GenderedContent<DeviceSizedPath>;
  /** Defaults to {@link DEFAULT_STAGE_SHELL.opacity}. */
  opacity?: number;
  /**
   * Color revealed when the background image is dimmed via `opacity`.
   * Defaults to {@link DEFAULT_STAGE_SHELL.backgroundWash} (`black`).
   * Use `white` for a light wash (e.g. RighteousChoice).
   */
  backgroundWash?: 'black' | 'white';
  /** Defaults to {@link DEFAULT_STAGE_SHELL.backgroundPosition}. */
  backgroundPosition?: string;
  /** Tablet (md–lg): nudge image horizontally, e.g. `44% center`. */
  backgroundPositionMd?: string;
  /** Mobile (< md): nudge image horizontally, e.g. `38% center`. */
  backgroundPositionSm?: string;
  gradientOverlayClasses?: string[]; // Extra gradient overlay divs to replicate in PillTransitionLayer so transition end matches page start
  /**
   * Text chrome for this stage. Defaults to `panel` (frosted glass) when omitted.
   * `backdrop` = gradient vignette; `none` = raw text on the image.
   */
  textSurface?: StageTextSurfaceMode;
  /** Used when `textSurface` is `panel`. Defaults to `dark`. */
  glassVariant?: 'dark' | 'light';
  /** Defaults to {@link DEFAULT_STAGE_SHELL.showBackgroundEffects}. */
  showBackgroundEffects?: boolean;
  /**
   * Defaults to {@link DEFAULT_STAGE_SHELL.scrollMode} (`content`).
   * Use `stage` only when the background should scroll with the copy.
   */
  scrollMode?: StageScrollMode;
  /**
   * Overlay color during pill mask expansion *into* this stage.
   * Defaults to `black` in {@link PillTransitionLayer}.
   */
  pillTransitionOverlayColor?: 'black' | 'white';
  /** Layout overrides only — defaults live in {@link DEFAULT_STORY_UI}. */
  additionalUiConfig?: StoryStageUiConfig;
  /** Body animation overrides only — defaults live in {@link DEFAULT_STAGE_BODY}. */
  body?: StageBodyAnimatedText;
  /** Next interaction translation namespace. */
  translationNamespace?: string;
  /**
   * Show the shared feedback-form link on this stage.
   * When omitted, defaults to `true` for `nextInteraction: 'none'` (terminal stages),
   * except where explicitly set to `false` (e.g. StayComfortable).
   */
  showFeedbackFormLink?: boolean;
}

type StageInteractionConfig =
  | {
      nextInteraction?: 'none';
      answerOptions?: never;
      steps?: never;
      externalLink?: never;
    }
  | {
      nextInteraction: 'pill';
      answerOptions?: never;
      steps?: never;
      externalLink?: never;
    }
  | {
      nextInteraction: 'answer';
      /** Single-shot answer stage (mutually exclusive with `steps`). */
      answerOptions: StageAnswerOptionConfig[];
      steps?: never;
      externalLink?: never;
    }
  | {
      nextInteraction: 'answer';
      /** Multi-step answer stage (mutually exclusive with flat `answerOptions`). */
      steps: StageStepConfig[];
      answerOptions?: never;
      externalLink?: never;
    }
  | {
      /** Terminal stage with a single outbound link (revealed after body text). */
      nextInteraction: 'external-link';
      externalLink: StageExternalLinkConfig;
      answerOptions?: never;
      steps?: never;
    };

export type StageConfig = BaseStageConfig & StageInteractionConfig;

/**
 * Effective next interaction for a stage, optionally scoped to the active step.
 * Multi-step answer stages may end on a pill step (no `answerOptions`).
 */
export function resolveStepNextInteraction(
  stageCfg: StageConfig,
  stepId?: StepId | null,
): StageNextInteraction {
  const stageInteraction: StageNextInteraction =
    stageCfg.nextInteraction ?? 'pill';
  if (stageInteraction !== 'answer') {
    return stageInteraction;
  }

  if (stepId != null && stageCfg.steps?.length) {
    const step = stageCfg.steps.find((s) => s.id === stepId);
    if (step && !step.answerOptions?.length) {
      return 'pill';
    }
  }

  return 'answer';
}

type StageBackgroundExt = 'jpg' | 'webp' | 'png';
type StageBackgroundOptions = { gendered?: boolean };

/**
 * Path for a stage-owned background.
 *
 * - Default: `/images/{stageId}.{ext}`
 * - `{ gendered: true }`: `/images/{stageId}_{male|female}.{ext}`
 */
export function stageBackground(
  stage: Stage,
  extOrOptions?: StageBackgroundExt | StageBackgroundOptions,
  options?: StageBackgroundOptions,
): GenderedContent<string> {
  const isOptions = typeof extOrOptions === 'object' && extOrOptions !== null;
  const fileExt = (isOptions ? undefined : extOrOptions) ?? 'jpg';
  const gendered = isOptions ? extOrOptions.gendered : options?.gendered;
  if (gendered) {
    return {
      male: `/images/${stage}_male.${fileExt}`,
      female: `/images/${stage}_female.${fileExt}`,
    };
  }
  return `/images/${stage}.${fileExt}`;
}

/**
 * Resolve config `backgroundImage` for story gender, then viewport.
 * Unset `mobile` / `tablet` keys keep `default` — no sibling fallback.
 */
export function resolveBackgroundImage(
  backgroundImage: GenderedContent<DeviceSizedPath> | undefined,
  gender: UserGender,
  device: ViewportDevice,
): string | undefined {
  if (backgroundImage == null) return undefined;
  return resolveDeviceSizedPath(
    resolveGenderedContent(backgroundImage, gender),
    device,
  );
}

/**
 * Object-position for the current viewport bucket (sm / md / default).
 * Used by stages and the pill transition so the expand handoff matches.
 */
export function resolveBackgroundPosition(
  config:
    | {
        backgroundPosition?: string;
        backgroundPositionMd?: string;
        backgroundPositionSm?: string;
      }
    | undefined,
  device: ViewportDevice,
): string {
  const fallback =
    config?.backgroundPosition ?? DEFAULT_STAGE_SHELL.backgroundPosition;
  if (device === 'mobile') {
    return config?.backgroundPositionSm ?? fallback;
  }
  if (device === 'tablet') {
    return (
      config?.backgroundPositionMd ?? config?.backgroundPositionSm ?? fallback
    );
  }
  return fallback;
}

export const stageConfig: Record<Stage, StageConfig> = {
  [StageId.Choice]: {
    backgroundImage: stageBackground(StageId.Choice, 'webp'),
    opacity: 0.2,
  },
  [StageId.Intro]: {
    backgroundImage: stageBackground(StageId.Intro),
    opacity: 0.2,
    showBackgroundEffects: false,
    nextInteraction: 'answer',
    answerOptions: [
      { id: AnswerId.CHOOSE_GENDER, labelKey: 'options.chooseGender' },
      { id: AnswerId.SKIP_GENDER, labelKey: 'options.ratherNot' },
    ],
    additionalUiConfig: {
      contentSpacing: 'sm',
      textSurfaceFrame: 'inset-compact',
      textPadding: 'intro',
    },
  },
  [StageId.Evaluation]: {
    backgroundImage: stageBackground(StageId.Evaluation),
    opacity: 0.5,
    gradientOverlayClasses: [
      'absolute inset-0 bg-gradient-to-b from-black/60 via-black/40 to-black/60 pointer-events-none',
      'absolute inset-0 bg-gradient-to-r from-transparent via-black/20 to-transparent pointer-events-none',
    ],
  },
  [StageId.CharacterIncompatible]: {
    backgroundImage: stageBackground(StageId.CharacterIncompatible),
    nextInteraction: 'none',
    opacity: 0.6,
  },
  [StageId.Explanation]: {
    backgroundImage: stageBackground(StageId.Explanation),
    opacity: 0.35,
    nextInteraction: 'pill',
    additionalUiConfig: {
      maxWidth: 'lg',
      contentSpacing: 'sm',
      textPadding: 'explanation',
    },
    body: {
      speed: 100,
      delayAfterComplete: 1200,
      textSize: 'lg',
      wordTransitionDuration: 5000,
    },
  },
  [StageId.HistoricalIntro]: {
    body: {
      textSize: 'lg',
    },
  },
  [StageId.HistoricalSlavery]: {
    backgroundImage: stageBackground(StageId.HistoricalSlavery),
    opacity: 0.6,
    textSurface: 'backdrop',
    additionalUiConfig: {
      backdropOpacity: 0.35,
      backdropFade: 0.15,
    },
    body: {
      speed: 150,
      textSize: 'lg',
      alignment: 'right',
    },
  },
  [StageId.HistoricalAuthoritarianism]: {
    backgroundImage: stageBackground(StageId.HistoricalAuthoritarianism),
    opacity: 0.65,
    textSurface: 'backdrop',
    additionalUiConfig: {
      backdropOpacity: 0.35,
      backdropFade: 0.2,
    },
    body: {
      speed: 150,
      textSize: 'lg',
      alignment: 'left',
    },
  },
  [StageId.PersonalAccountability]: {
    backgroundImage: stageBackground(StageId.PersonalAccountability),
    backgroundPositionMd: '54% center',
    backgroundPositionSm: '58% center',
    opacity: 0.5,
    textSurface: 'backdrop',
    additionalUiConfig: {
      backdropOpacity: 0.2,
      backdropFade: 0.15,
    },
    nextInteraction: 'answer',
    steps: [
      {
        id: PersonalAccountabilityStepId.Initial,
        answerOptions: [
          { id: AnswerId.YES, labelKey: 'options.yes' },
          { id: AnswerId.NO, labelKey: 'options.no' },
        ],
      },
      {
        id: PersonalAccountabilityStepId.OnlyBecauseOthers,
        answerOptions: [
          { id: AnswerId.YES, labelKey: 'options.yes' },
          { id: AnswerId.NO, labelKey: 'options.no' },
        ],
      },
    ],
  },
  [StageId.InjusticePersists]: {
    backgroundImage: stageBackground(StageId.InjusticePersists),
    backgroundPositionMd: '53% center',
    backgroundPositionSm: '56% center',
    opacity: 0.5,
    nextInteraction: 'none',
    body: {
      delayAfterComplete: 800,
    },
  },
  [StageId.PersonalQuestion]: {
    backgroundImage: stageBackground(StageId.PersonalQuestion, {
      gendered: true,
    }),
    opacity: 0.3,
    nextInteraction: 'answer',
    answerOptions: [
      { id: 'YES', labelKey: 'options.yes' },
      { id: 'HOPEFULLY', labelKey: 'options.hopefully' },
      { id: 'NO', labelKey: 'options.no' },
    ],
    body: {
      textSize: 'xl',
    },
  },
  [StageId.BreakingQuestion]: {
    backgroundImage: stageBackground(StageId.BreakingQuestion, {
      gendered: true,
    }),
    textSurface: 'backdrop',
    opacity: 0.5,
    additionalUiConfig: {
      backdropOpacity: 0.2,
      backdropFade: 0.2,
    },
    nextInteraction: 'answer',
    answerOptions: [
      { id: 'ACCEPT', labelKey: 'options.accept.label' },
      { id: 'REJECT', labelKey: 'options.reject.label' },
    ],
  },
  [StageId.StillWantToKnow]: {
    // Reuse breaking-question art until dedicated assets exist
    backgroundImage: stageBackground(StageId.BreakingQuestion, {
      gendered: true,
    }),
    textSurface: 'backdrop',
    opacity: 0.5,
    additionalUiConfig: {
      backdropOpacity: 0.2,
      backdropFade: 0.2,
    },
    nextInteraction: 'answer',
    answerOptions: [
      { id: 'ACCEPT', labelKey: 'options.accept.label' },
      { id: 'REJECT', labelKey: 'options.reject.label' },
    ],
  },
  [StageId.SpasaStory]: {
    backgroundImage: stageBackground(StageId.SpasaStory),
    opacity: 0.7,
    textSurface: 'backdrop',
    additionalUiConfig: {
      backdropOpacity: 0.2,
      backdropFade: 0.1,
    },
  },
  [StageId.SpasaRevelation]: {
    backgroundImage: stageBackground(StageId.SpasaRevelation),
    backgroundPositionMd: '42% center',
    backgroundPositionSm: '34% center',
    opacity: 0.7,
    textSurface: 'backdrop',
    additionalUiConfig: {
      backdropOpacity: 0.15,
      backdropFade: 0.1,
      backdropColor: '#AA8282',
    },
  },
  [StageId.OtherPigs]: {
    backgroundImage: stageBackground(StageId.OtherPigs),
    opacity: 0.6,
    textSurface: 'backdrop',
    additionalUiConfig: {
      backdropOpacity: 0.45,
      backdropFade: 0.25,
    },
  },
  [StageId.WantToSeeThem]: {
    // Reuse other-pigs art until dedicated assets exist
    backgroundImage: stageBackground(StageId.OtherPigs),
    opacity: 0.55,
    textSurface: 'backdrop',
    additionalUiConfig: {
      backdropOpacity: 0.4,
      backdropFade: 0.2,
    },
    nextInteraction: 'answer',
    steps: [
      {
        id: WantToSeeThemStepId.Prompt,
        answerOptions: [
          { id: AnswerId.YES, labelKey: 'options.yes' },
          { id: AnswerId.NO, labelKey: 'options.no' },
        ],
      },
      {
        id: WantToSeeThemStepId.Watch,
        video: { src: '/videos/want-to-see-them.mp4' },
      },
      { id: WantToSeeThemStepId.Decline },
    ],
    body: {
      textSize: 'xl',
    },
  },
  [StageId.RootOfTheProblem]: {
    backgroundImage: stageBackground(StageId.RootOfTheProblem),
    opacity: 0.7,
    textSurface: 'backdrop',
    additionalUiConfig: {
      backdropOpacity: 0.4,
      backdropFade: 0.1,
    },
  },
  [StageId.AnimalsTreatedAsProducts]: {
    backgroundImage: stageBackground(StageId.AnimalsTreatedAsProducts),
    opacity: 0.7,
    textSurface: 'backdrop',
    additionalUiConfig: {
      backdropOpacity: 0.4,
      backdropFade: 0.1,
    },
  },
  [StageId.LetThemLive]: {
    backgroundImage: stageBackground(StageId.LetThemLive),
    backgroundPositionMd: '60% center',
    backgroundPositionSm: '82% center',
    opacity: 0.65,
    textSurface: 'backdrop',
    additionalUiConfig: {
      backdropOpacity: 0.3,
      backdropFade: 0.25,
      backdropColor: '#61635D',
    },
    nextInteraction: 'answer',
    answerOptions: [
      { id: 'ACCEPT', labelKey: 'options.accept' },
      { id: 'REJECT', labelKey: 'options.reject' },
    ],
  },
  [StageId.AcceptingSelfOwnership]: {
    backgroundImage: stageBackground(StageId.AcceptingSelfOwnership),
    opacity: 0.55,
    textSurface: 'backdrop',
    additionalUiConfig: {
      backdropOpacity: 0.1,
      backdropFade: 0.1,
    },
    backgroundPosition: 'right',
    nextInteraction: 'answer',
    answerOptions: [
      { id: 'ACCEPT', labelKey: 'options.accept' },
      { id: 'REJECT', labelKey: 'options.reject' },
    ],
    body: {
      delayAfterComplete: 800,
    },
  },
  [StageId.DishonestSelfOwnership]: {
    backgroundImage: stageBackground(StageId.DishonestSelfOwnership),
    opacity: 0.5,
    nextInteraction: 'none',
    body: {
      delayAfterComplete: 800,
    },
  },
  [StageId.FromTheWild]: {
    backgroundImage: stageBackground(StageId.FromTheWild),
    opacity: 0.65,
    textSurface: 'backdrop',
    additionalUiConfig: {
      backdropOpacity: 0.35,
      backdropFade: 0.1,
    },
  },
  [StageId.ReproductionControl]: {
    backgroundImage: stageBackground(StageId.ReproductionControl),
    opacity: 0.7,
    textSurface: 'backdrop',
    additionalUiConfig: {
      backdropOpacity: 0.3,
      backdropFade: 0.1,
      backdropColor: '#263841',
    },
  },
  [StageId.ViciousCycle]: {
    backgroundImage: stageBackground(StageId.ViciousCycle),
    opacity: 0.6,
    textSurface: 'backdrop',
    additionalUiConfig: {
      backdropOpacity: 0.35,
      backdropFade: 0.1,
      backdropColor: '#655942',
    },
  },
  [StageId.CowFate]: {
    backgroundImage: stageBackground(StageId.CowFate),
    opacity: 0.65,
    textSurface: 'backdrop',
    additionalUiConfig: {
      backdropOpacity: 0.4,
      backdropFade: 0.25,
    },
  },
  [StageId.AnimalCostOfLiving]: {
    backgroundImage: stageBackground(StageId.AnimalCostOfLiving),
    backgroundPositionMd: '42% center',
    backgroundPositionSm: '10% center',
    opacity: 0.7,
    textSurface: 'backdrop',
    additionalUiConfig: {
      backdropOpacity: 0.25,
      backdropFade: 0.1,
    },
  },
  [StageId.SolutionUse]: {
    nextInteraction: 'answer',
    answerOptions: [
      { id: 'YES', labelKey: 'options.yes' },
      { id: 'NO', labelKey: 'options.no' },
    ],
  },
  [StageId.SolutionKnow]: {
    backgroundImage: stageBackground(StageId.SolutionKnow),
    opacity: 0.7,
    textSurface: 'backdrop',
    additionalUiConfig: {
      backdropOpacity: 0.3,
      backdropFade: 0.25,
    },
    nextInteraction: 'answer',
    answerOptions: [
      { id: 'YES', labelKey: 'options.yes' },
      { id: 'DONT_KNOW', labelKey: 'options.dontKnow' },
      { id: 'NO', labelKey: 'options.no' },
    ],
  },
  [StageId.VeganDietHealth]: {
    backgroundImage: stageBackground(StageId.VeganDietHealth, 'webp'),
    opacity: 0.4,
    nextInteraction: 'answer',
    answerOptions: [
      { id: 'ACCEPT', labelKey: 'options.accept' },
      { id: 'REJECT', labelKey: 'options.reject' },
    ],
  },
  [StageId.AdditionalResources]: {
    backgroundImage: stageBackground(StageId.AdditionalResources, 'webp'),
    opacity: 0.55,
    nextInteraction: 'answer',
    answerOptions: [
      { id: 'ACCEPT', labelKey: 'options.accept' },
      { id: 'REJECT', labelKey: 'options.reject' },
    ],
  },
  // Copy of the Cognitive Dissonance "would you like to try it?" step.
  [StageId.HealthVeganChallengeOffer]: {
    backgroundImage: `/images/${StageId.CognitiveDissonance}_${CognitiveDissonanceStepId.VeganChallenge}.jpg`,
    opacity: 0.5,
    nextInteraction: 'answer',
    answerOptions: [
      { id: AnswerId.YES, labelKey: 'options.yes' },
      { id: AnswerId.NO, labelKey: 'options.no' },
    ],
    body: {
      delayAfterComplete: 800,
    },
  },
  // Copy of the Vegan Challenge stage.
  [StageId.HealthVeganChallenge]: {
    nextInteraction: 'external-link',
    externalLink: {
      href: 'https://utm.io/Veganizazov',
      labelKey: 'linkLabel',
      imageSrc: '/images/vegan-challenge-logo.png',
      afterLinkKey: 'afterLink',
    },
    body: {
      delayAfterComplete: 800,
    },
  },
  [StageId.SolutionChoice]: {
    backgroundImage: stageBackground(StageId.SolutionChoice),
    opacity: 0.7,
    textSurface: 'backdrop',
    additionalUiConfig: {
      backdropOpacity: 0.35,
      backdropFade: 0.1,
    },
    nextInteraction: 'answer',
    answerOptions: [
      { id: 'AGREE', labelKey: 'options.agree' },
      { id: 'DISAGREE', labelKey: 'options.disagree' },
    ],
  },
  [StageId.AddressingContradiction]: {
    backgroundImage: stageBackground(StageId.AddressingContradiction),
    opacity: 0.5,
    textSurface: 'backdrop',
    additionalUiConfig: {
      backdropOpacity: 0.35,
      backdropFade: 0.1,
    },
    nextInteraction: 'answer',
    answerOptions: [
      { id: 'AGREE', labelKey: 'options.agree' },
      { id: 'DISAGREE', labelKey: 'options.disagree' },
    ],
  },
  [StageId.NotHonest]: {
    backgroundImage: stageBackground(StageId.NotHonest),
    opacity: 0.5,
    textSurface: 'backdrop',
    additionalUiConfig: {
      backdropOpacity: 0.1,
      backdropFade: 0.1,
    },
    nextInteraction: 'none',
    body: {
      delayAfterComplete: 800,
    },
  },
  [StageId.AlignBehaviour]: {
    backgroundImage: stageBackground(StageId.AlignBehaviour),
    opacity: 0.5,
    nextInteraction: 'answer',
    answerOptions: [
      { id: 'YES', labelKey: 'options.yes' },
      { id: 'NO', labelKey: 'options.no' },
    ],
  },
  [StageId.VeganSociety]: {
    // No dedicated background yet
    nextInteraction: 'answer',
    answerOptions: [
      { id: AnswerId.YES, labelKey: 'options.yes' },
      { id: AnswerId.NO, labelKey: 'options.no' },
    ],
    body: {
      textSize: 'md',
    },
  },
  [StageId.FittingInSociety]: {
    backgroundImage: stageBackground(StageId.FittingInSociety),
    opacity: 0.5,
    textSurface: 'backdrop',
    additionalUiConfig: {
      backdropOpacity: 0.35,
      backdropFade: 0.1,
    },
    nextInteraction: 'answer',
    answerOptions: [
      { id: AnswerId.YES, labelKey: 'options.yes' },
      { id: AnswerId.NO, labelKey: 'options.no' },
    ],
    body: {
      delayAfterComplete: 800,
    },
  },
  [StageId.VeganismPrinciple]: {
    nextInteraction: 'pill',
  },
  [StageId.StayComfortable]: {
    // Shared with Choice — first stage owns the file
    backgroundImage: stageBackground(StageId.Choice, 'webp'),
    opacity: 0.3,
    nextInteraction: 'none',
    showFeedbackFormLink: false,
  },
  [StageId.WouldYouLikeToBe]: {
    backgroundImage: stageBackground(StageId.WouldYouLikeToBe),
    opacity: 0.5,
    textSurface: 'backdrop',
    nextInteraction: 'answer',
    answerOptions: [
      { id: 'AGREE', labelKey: 'options.agree.label' },
      { id: 'DISAGREE', labelKey: 'options.disagree.label' },
    ],
    additionalUiConfig: {
      backdropOpacity: 0.2,
      backdropFade: 0.2,
    },
  },
  [StageId.RecognizingInjustice]: {
    opacity: 0.5,
    nextInteraction: 'none',
    body: {
      delayAfterComplete: 800,
    },
  },
  [StageId.ApatheticStance]: {
    backgroundImage: stageBackground(StageId.ApatheticStance, {
      gendered: true,
    }),
    opacity: 0.4,
    nextInteraction: 'none',
    body: {
      delayAfterComplete: 800,
    },
  },
  [StageId.NotAcceptingHealth]: {
    backgroundImage: stageBackground(StageId.NotAcceptingHealth, {
      gendered: true,
    }),
    opacity: 0.5,
    nextInteraction: 'none',
    body: {
      delayAfterComplete: 800,
    },
  },
  [StageId.Excuse]: {
    backgroundImage: {
      default: `/images/${StageId.Excuse}.jpg`,
      mobile: `/images/${StageId.Excuse}_mobile.jpg`,
      tablet: `/images/${StageId.Excuse}_mobile.jpg`,
    },
    opacity: 0.4,
    nextInteraction: 'answer',
    answerOptions: [
      { id: 'NO', labelKey: 'options.no' },
      { id: 'YES', labelKey: 'options.yes' },
    ],
  },
  [StageId.DoubleStandard]: {
    // Shared with Explanation — first stage owns the file
    backgroundImage: stageBackground(StageId.Explanation),
    opacity: 0.4,
    nextInteraction: 'answer',
    answerOptions: [
      { id: 'WILL_STOP', labelKey: 'options.willStop' },
      { id: 'NOT_RESPONSIBLE', labelKey: 'options.notResponsible' },
      { id: 'NOT_IN_THEIR_PLACE', labelKey: 'options.notInTheirPlace' },
    ],
    body: {
      delayAfterComplete: 800,
    },
  },
  [StageId.NotThreatened]: {
    backgroundImage: stageBackground(StageId.NotThreatened),
    opacity: 0.5,
    nextInteraction: 'none',
    body: {
      delayAfterComplete: 800,
    },
  },
  [StageId.YouAreResponsible]: {
    backgroundImage: stageBackground(StageId.YouAreResponsible),
    opacity: 0.5,
    nextInteraction: 'answer',
    answerOptions: [
      { id: 'ACCEPT', labelKey: 'options.accept' },
      { id: 'REJECT', labelKey: 'options.reject' },
    ],
    body: {
      delayAfterComplete: 800,
    },
  },
  [StageId.CognitiveDissonance]: {
    nextInteraction: 'answer',
    steps: [
      {
        id: CognitiveDissonanceStepId.Explanation,
        answerOptions: [
          { id: AnswerId.CONTINUE, labelKey: 'options.continue' },
        ],
      },
      {
        id: CognitiveDissonanceStepId.SevenDays,
        backgroundImage: {
          male: `/images/${StageId.CognitiveDissonance}_${CognitiveDissonanceStepId.SevenDays}_male.jpg`,
          female: `/images/${StageId.CognitiveDissonance}_${CognitiveDissonanceStepId.SevenDays}_female.jpg`,
        },
        // Tall painting (828×1600): crop starts 7.5% from the top on every
        // screen, just above Esmeralda's bun, so the most crowd shows without
        // cutting her head. 193.24vw = rendered image height when width-bound;
        // when height-bound (portrait phones) the offset clamps to 0.
        textSurface: 'backdrop',
        backdrop: {
          backdropOpacity: 0.35,
          backdropFade: 0.1,
        },
        backgroundPosition: {
          male: 'center',
          female:
            'center clamp(calc(100vh - max(193.24vw, 100vh)), calc(-0.075 * max(193.24vw, 100vh)), 0px)',
        },
        opacity: 0.5,
        answerOptions: [
          { id: AnswerId.CONTINUE, labelKey: 'options.continue' },
        ],
      },
      {
        id: CognitiveDissonanceStepId.VeganChallenge,
        backgroundImage: `/images/${StageId.CognitiveDissonance}_${CognitiveDissonanceStepId.VeganChallenge}.jpg`,
        opacity: 0.5,
        answerOptions: [
          { id: AnswerId.YES, labelKey: 'options.yes' },
          { id: AnswerId.NO, labelKey: 'options.no' },
        ],
      },
    ],
    body: {
      delayAfterComplete: 800,
    },
  },
  [StageId.VeganChallenge]: {
    // No dedicated background yet
    nextInteraction: 'external-link',
    externalLink: {
      href: 'https://utm.io/Veganizazov',
      labelKey: 'linkLabel',
      imageSrc: '/images/vegan-challenge-logo.png',
      afterLinkKey: 'afterLink',
    },
    body: {
      delayAfterComplete: 800,
    },
  },
  [StageId.ActResponsibly]: {
    nextInteraction: 'answer',
    answerOptions: [
      { id: 'YES', labelKey: 'options.yes' },
      { id: 'NO', labelKey: 'options.no' },
    ],
    body: {
      delayAfterComplete: 800,
    },
  },
  [StageId.NotWhoYouThink]: {
    backgroundImage: stageBackground(StageId.NotWhoYouThink),
    opacity: 0.5,
    nextInteraction: 'none',
    body: {
      delayAfterComplete: 800,
    },
  },
  [StageId.AvoidingResponsibility]: {
    backgroundImage: stageBackground(StageId.AvoidingResponsibility, {
      gendered: true,
    }),
    opacity: 0.5,
    textSurface: 'backdrop',
    additionalUiConfig: {
      backdropOpacity: 0.35,
      backdropFade: 0.1,
    },
    nextInteraction: 'none',
    body: {
      delayAfterComplete: 800,
    },
  },
  [StageId.OkWithInjustice]: {
    backgroundImage: stageBackground(StageId.OkWithInjustice),
    opacity: 0.5,
    nextInteraction: 'none',
    body: {
      delayAfterComplete: 800,
    },
  },
  [StageId.RighteousChoice]: {
    backgroundImage: stageBackground(StageId.RighteousChoice),
    opacity: 0.5,
    backgroundWash: 'white',
    textSurface: 'backdrop',
    nextInteraction: 'pill',
    pillTransitionOverlayColor: 'white',
    body: {
      delayAfterComplete: 800,
      textTone: 'dark',
    },
    additionalUiConfig: {
      maxWidth: '3xl',
      backdropColor: '#ffffff',
      backdropOpacity: 0.15,
      backdropFade: 0.1,
    },
  },
  [StageId.CourageousChoice]: {
    backgroundImage: stageBackground(StageId.CourageousChoice, {
      gendered: true,
    }),
    opacity: 0.85,
    textSurface: 'backdrop',
    nextInteraction: 'pill',
    pillTransitionOverlayColor: 'white',
    body: {
      delayAfterComplete: 800,
    },
    additionalUiConfig: {
      maxWidth: '3xl',
      backdropColor: '#ffffff',
      backdropOpacity: 0.1,
      backdropFade: 0.2,
    },
  },
  [StageId.JoinUs]: {
    backgroundImage: stageBackground(StageId.JoinUs, { gendered: true }),
    opacity: 0.55,
    nextInteraction: 'none',
    pillTransitionOverlayColor: 'white',
    additionalUiConfig: {
      maxWidth: '3xl',
    },
  },
};

/** Whether this stage should show the shared Google Form feedback link. */
export function stageShowsFeedbackFormLink(stage: Stage): boolean {
  const cfg = stageConfig[stage];
  if (typeof cfg.showFeedbackFormLink === 'boolean') {
    return cfg.showFeedbackFormLink;
  }
  return (
    cfg.nextInteraction === 'none' || cfg.nextInteraction === 'external-link'
  );
}
