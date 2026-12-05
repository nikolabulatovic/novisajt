import type { MaskStyle } from '@/src/hooks/useMaskExpansion';
import type { PillFrame } from '@/src/lib/pillOrigin';

/** Reveal strategies for the pill expand transition. */
export type PillTransitionTechniqueId = 'svg-mask' | 'clip-window';

/** Shared next-stage composite drawn inside the expanding reveal. */
export interface PillTransitionSceneProps {
  backgroundWash: string;
  backgroundImage?: string;
  /** Resolved object-position for the current viewport (sm/md/default). */
  backgroundPosition: string;
  backgroundOpacity: number;
  gradientOverlayClasses: string[];
  overlayColor: 'black' | 'white';
  /** 0 at start → 1 at full expand; overlay fades out with this. */
  expansionProgress: number;
}

export interface PillTransitionTechniqueProps {
  maskStyle: MaskStyle;
  /** Overlay size; the next stage's backdrop is drawn at this size. */
  frame: PillFrame;
  scene: PillTransitionSceneProps;
}
