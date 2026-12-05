import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import type { PillFrame, PillOrigin } from '@/src/lib/pillOrigin';
import { appleEaseOut } from '@/src/utils/easing';

const EXPANSION_DURATION = 1500;

/** Max frame gap counted; a longer stall pauses instead of skipping ahead. */
const MAX_FRAME_STEP_MS = 34;

export type MaskStyle = {
  width: string;
  height: string;
  borderRadius: string;
  left: string;
  top: string;
};

export interface UseMaskExpansionReturn {
  expansionProgress: number;
  startExpansion: (origin: PillOrigin, frame: PillFrame) => void;
  reset: () => void;
  maskStyle: MaskStyle;
  /** Overlay size the mask grows to, measured when the expansion starts. */
  frame: PillFrame;
}

const EMPTY_FRAME: PillFrame = { width: 0, height: 0 };

/**
 * Animates a rounded rect from `origin` to fill `frame`, the full-screen
 * overlay. Both are in the overlay's coordinates.
 */
export function useMaskExpansion({
  duration = EXPANSION_DURATION,
  onComplete,
}: {
  duration?: number;
  onComplete?: () => void;
} = {}): UseMaskExpansionReturn {
  const [expansionProgress, setExpansionProgress] = useState(0);
  const [origin, setOrigin] = useState<PillOrigin | null>(null);
  const [frame, setFrame] = useState<PillFrame>(EMPTY_FRAME);
  const onCompleteRef = useRef(onComplete);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  const reset = useCallback(() => {
    if (rafRef.current != null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    setExpansionProgress(0);
    setOrigin(null);
    setFrame(EMPTY_FRAME);
  }, []);

  const startExpansion = useCallback(
    (nextOrigin: PillOrigin, nextFrame: PillFrame) => {
      if (rafRef.current != null) {
        cancelAnimationFrame(rafRef.current);
      }

      setOrigin(nextOrigin);
      setFrame(nextFrame);
      setExpansionProgress(0);

      // Clock starts at the first frame, not the click.
      let elapsed = 0;
      let lastFrameTime: number | null = null;

      const animate = (now: number) => {
        if (lastFrameTime != null) {
          elapsed += Math.min(now - lastFrameTime, MAX_FRAME_STEP_MS);
        }
        lastFrameTime = now;
        const linearProgress = Math.min(elapsed / duration, 1);
        setExpansionProgress(appleEaseOut(linearProgress));

        if (linearProgress < 1) {
          rafRef.current = requestAnimationFrame(animate);
        } else {
          rafRef.current = null;
          onCompleteRef.current?.();
        }
      };

      rafRef.current = requestAnimationFrame(animate);
    },
    [duration],
  );

  const maskStyle = useMemo<MaskStyle>(() => {
    if (!origin) {
      return {
        width: '0px',
        height: '0px',
        borderRadius: '0px',
        left: '0px',
        top: '0px',
      };
    }

    const p = expansionProgress;
    const width = origin.width + (frame.width - origin.width) * p;
    const height = origin.height + (frame.height - origin.height) * p;
    const borderRadius = (origin.height / 2) * (1 - p);
    const left = origin.left * (1 - p);
    const top = origin.top * (1 - p);

    return {
      width: `${width}px`,
      height: `${height}px`,
      borderRadius: `${borderRadius}px`,
      left: `${left}px`,
      top: `${top}px`,
    };
  }, [expansionProgress, origin, frame]);

  return {
    expansionProgress,
    startExpansion,
    reset,
    maskStyle,
    frame,
  };
}
