'use client';

import { Fragment, useMemo } from 'react';

import {
  STORY_STAGE_TEXT_SIZE_CLASS,
  type StoryStageTextSize,
} from '@/src/constants/storyStageTokens';
import { useSkipStoryPacing } from '@/src/hooks/useSkipStoryPacing';
import { useWordAnimation } from '@/src/hooks/useWordAnimation';
import {
  type AnimatedTextBlock,
  type AnimatedTextSegment,
  isAnimatedTextBlock,
} from '@/src/lib/i18n/animatedText';
import {
  expandInlineEmphasisInBlock,
  linesToEmphasizedBlock,
} from '@/src/lib/i18n/inlineEmphasis';
import { DEFAULT_STAGE_BODY } from '@/src/lib/story/stageUiConfig';

interface AnimatedTextProps {
  text: string | string[] | AnimatedTextBlock;
  speed?: number;
  delayAfterComplete?: number;
  onComplete?: () => void;
  textSize?: StoryStageTextSize;
  alignment?: 'left' | 'center' | 'right';
  className?: string;
  wordTransitionDelay?: number;
  wordTransitionDuration?: number;
  mode?: 'word' | 'char';
}

const alignmentClasses = {
  left: 'text-left',
  center: 'text-center',
  right: 'text-right',
};

const PARAGRAPH_GAP_CLASS = 'space-y-6';
const UNIT_TRANSITION_CLASS = 'transition-all ease-out';
const UNIT_VISIBLE_CLASS = 'opacity-100 translate-y-0';
const UNIT_HIDDEN_CLASS = 'opacity-0 translate-y-4';

/** One animated unit (a word, or a character in `char` mode), possibly mixing styles. */
type AnimatedUnit = AnimatedTextSegment[];

/**
 * Normalize any accepted copy shape into styled lines. Plain strings become a
 * single unstyled segment per line, so emphasized and plain copy share one
 * render path. Supports `{b:…}` / `{i:…}` / `{bi:…}` markers.
 */
function toStyledLines(
  text: string | string[] | AnimatedTextBlock,
): AnimatedTextBlock {
  if (isAnimatedTextBlock(text)) {
    return expandInlineEmphasisInBlock(text);
  }
  const lines = Array.isArray(text) ? text : [text];
  return linesToEmphasizedBlock(
    lines.map((line) => (typeof line === 'string' ? line : '')),
  );
}

/**
 * Split a styled line into animated units exactly as its plain text would
 * split (`text.split(' ')` / `text.split('')`), so emphasis markers never add
 * pauses or detach punctuation from the word it belongs to.
 */
function toUnits(
  segments: AnimatedTextSegment[],
  mode: 'word' | 'char',
): AnimatedUnit[] {
  if (mode === 'char') {
    return segments.flatMap((segment) =>
      segment.text.split('').map((char) => [{ ...segment, text: char }]),
    );
  }

  const units: AnimatedUnit[] = [[]];
  for (const segment of segments) {
    segment.text.split(' ').forEach((part, partIndex) => {
      if (partIndex > 0) units.push([]);
      if (part) units[units.length - 1].push({ ...segment, text: part });
    });
  }
  return units;
}

function plainText(segments: AnimatedTextSegment[]): string {
  return segments.map((segment) => segment.text).join('');
}

export default function AnimatedText({
  text,
  speed = DEFAULT_STAGE_BODY.speed,
  delayAfterComplete = DEFAULT_STAGE_BODY.delayAfterComplete,
  onComplete,
  textSize = DEFAULT_STAGE_BODY.textSize,
  alignment = DEFAULT_STAGE_BODY.alignment,
  className = '',
  wordTransitionDelay = 15,
  wordTransitionDuration = DEFAULT_STAGE_BODY.wordTransitionDuration,
  mode = 'word',
}: AnimatedTextProps) {
  // Instant reveal when `?anim=0` / `?test=1` (independent of stage nav).
  const skipPacing = useSkipStoryPacing();
  const transitionDelayStep = skipPacing ? 0 : wordTransitionDelay;
  const transitionDurationMs = skipPacing ? 0 : wordTransitionDuration;

  const styledLines = useMemo(() => toStyledLines(text), [text]);
  const lines = useMemo(
    () => styledLines.map((item) => toUnits(item.line, mode)),
    [styledLines, mode],
  );
  // The hook counts units from the plain text, which splits the same way.
  const plainLines = useMemo(
    () => styledLines.map((item) => plainText(item.line)),
    [styledLines],
  );

  const { visibleWordCount } = useWordAnimation({
    text: plainLines,
    speed,
    delayAfterComplete,
    onComplete,
    mode,
    instant: skipPacing,
  });

  const lineStartIndices: number[] = [];
  let nextIndex = 0;
  for (const units of lines) {
    lineStartIndices.push(nextIndex);
    nextIndex += units.length;
  }

  return (
    <div
      className={`${PARAGRAPH_GAP_CLASS} ${alignmentClasses[alignment]} ${className}`}
    >
      {lines.map((units, lineIndex) => (
        <p
          key={lineIndex}
          className={`${STORY_STAGE_TEXT_SIZE_CLASS[textSize]} leading-relaxed`}
        >
          {units.map((unit, unitIndex) => {
            const index = lineStartIndices[lineIndex] + unitIndex;
            const isVisible = index < visibleWordCount;

            return (
              <span
                key={unitIndex}
                className={`${UNIT_TRANSITION_CLASS} ${
                  isVisible ? UNIT_VISIBLE_CLASS : UNIT_HIDDEN_CLASS
                }`}
                style={{
                  transitionDuration: isVisible
                    ? `${transitionDurationMs}ms`
                    : '0ms',
                  transitionDelay: isVisible
                    ? `${index * transitionDelayStep}ms`
                    : '0ms',
                }}
              >
                {unit.map((piece, pieceIndex) =>
                  piece.bold || piece.italic ? (
                    <span
                      key={pieceIndex}
                      className={`${piece.bold ? 'font-bold' : ''} ${
                        piece.italic ? 'italic' : ''
                      }`}
                    >
                      {piece.text}
                    </span>
                  ) : (
                    <Fragment key={pieceIndex}>{piece.text}</Fragment>
                  ),
                )}
                {mode === 'word' && unitIndex < units.length - 1 ? ' ' : ''}
              </span>
            );
          })}
        </p>
      ))}
    </div>
  );
}
