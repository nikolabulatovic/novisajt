'use client';

import { type RefObject, useEffect, useLayoutEffect, useRef } from 'react';

import type { Stage } from '@/src/contexts/NavigationContext';
import { useResolvedBackgroundImage } from '@/src/hooks/useResolvedBackgroundImage';
import {
  type PillFrame,
  type PillOrigin,
  fallbackPillOrigin,
  pillOriginInFrame,
} from '@/src/lib/pillOrigin';
import { warmStageImage } from '@/src/lib/preloadStageImage';
import { stageConfig } from '@/src/lib/story/stageUiConfig';

/** The overlay's box, read the same way the pill was (works when zoomed). */
function measureFrame(overlay: HTMLElement | null) {
  if (overlay) return overlay.getBoundingClientRect();
  return {
    left: 0,
    top: 0,
    width: window.innerWidth,
    height: window.innerHeight,
  };
}

/**
 * Starts pill mask expansion as soon as a stage is pending, warms the
 * destination static image URL in parallel, and clears a stale full-viewport
 * mask after the overlay finishes fading out.
 */
export function usePillTransitionExpansion({
  pendingNextStage,
  origin,
  persistedOrigin,
  overlayRef,
  isFadingOut,
  startExpansion,
  reset,
}: {
  pendingNextStage: Stage | null;
  origin: PillOrigin | null;
  persistedOrigin: PillOrigin | null;
  /** The full-screen overlay; mounted by the time the layout effect runs. */
  overlayRef: RefObject<HTMLElement | null>;
  isFadingOut: boolean;
  startExpansion: (origin: PillOrigin, frame: PillFrame) => void;
  reset: () => void;
}) {
  const pendingImageSrc = useResolvedBackgroundImage(
    pendingNextStage
      ? stageConfig[pendingNextStage]?.backgroundImage
      : undefined,
  );
  const startedForStageRef = useRef<Stage | null>(null);

  useLayoutEffect(() => {
    if (!pendingNextStage) {
      startedForStageRef.current = null;
      return;
    }
    if (startedForStageRef.current === pendingNextStage) return;

    startedForStageRef.current = pendingNextStage;
    const frame = measureFrame(overlayRef.current);
    const pill = origin ?? persistedOrigin;
    startExpansion(
      pill ? pillOriginInFrame(pill, frame) : fallbackPillOrigin(frame),
      { width: frame.width, height: frame.height },
    );
    warmStageImage(pendingImageSrc);
  }, [
    pendingNextStage,
    origin,
    persistedOrigin,
    overlayRef,
    startExpansion,
    pendingImageSrc,
  ]);

  useEffect(() => {
    if (pendingNextStage || isFadingOut) return;
    reset();
  }, [pendingNextStage, isFadingOut, reset]);
}
