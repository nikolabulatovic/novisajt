import { useEffect, useMemo, useRef, useState } from 'react';

import { DEFAULT_STAGE_BODY } from '@/src/lib/story/stageUiConfig';

interface UseWordAnimationOptions {
  text: string | string[];
  speed?: number; // ms per word or char
  delayAfterComplete?: number; // ms to wait after animation completes
  onComplete?: () => void;
  mode?: 'word' | 'char';
  /** Skip typing + delay; show all units and fire onComplete immediately. */
  instant?: boolean;
}

export function useWordAnimation({
  text,
  speed = DEFAULT_STAGE_BODY.speed,
  delayAfterComplete = DEFAULT_STAGE_BODY.delayAfterComplete,
  onComplete,
  mode = 'word',
  instant = false,
}: UseWordAnimationOptions) {
  const [visibleWordCount, setVisibleWordCount] = useState(0);
  const [showButton, setShowButton] = useState(false);
  const onCompleteRef = useRef(onComplete);
  const hasAnimatedRef = useRef(false);

  // Update ref when onComplete changes, but don't trigger re-animation
  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  const textArray = useMemo(
    () => (Array.isArray(text) ? text : [text]),
    [text],
  );
  const allWords = useMemo(
    () =>
      textArray.flatMap((sentence) =>
        mode === 'char' ? sentence.split('') : sentence.split(' '),
      ),
    [textArray, mode],
  );
  const totalWords = allWords.length;
  const textKey = useMemo(
    () => allWords.join(mode === 'char' ? '' : ' '),
    [allWords, mode],
  );

  useEffect(() => {
    setVisibleWordCount(0);
    setShowButton(false);
    hasAnimatedRef.current = false;

    if (instant) {
      setVisibleWordCount(totalWords);
      setShowButton(true);
      hasAnimatedRef.current = true;
      onCompleteRef.current?.();
      return;
    }

    let currentIndex = 0;
    let completeTimeoutId: ReturnType<typeof setTimeout> | undefined;
    const interval = setInterval(() => {
      if (currentIndex < totalWords) {
        setVisibleWordCount(currentIndex + 1);
        currentIndex++;
      } else {
        clearInterval(interval);
        hasAnimatedRef.current = true;
        completeTimeoutId = setTimeout(() => {
          setShowButton(true);
          if (onCompleteRef.current) {
            onCompleteRef.current();
          }
        }, delayAfterComplete);
      }
    }, speed);

    return () => {
      clearInterval(interval);
      if (completeTimeoutId !== undefined) {
        clearTimeout(completeTimeoutId);
      }
    };
  }, [totalWords, speed, delayAfterComplete, textKey, instant]);

  return {
    visibleWordCount,
    showButton,
    totalWords,
    textArray,
    allWords,
  };
}
