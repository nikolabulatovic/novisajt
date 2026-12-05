export interface PillOrigin {
  left: number;
  top: number;
  width: number;
  height: number;
}

/** Size of the full-screen overlay the pill expands to fill. */
export interface PillFrame {
  width: number;
  height: number;
}

export function pillOriginFromRect(rect: DOMRect): PillOrigin {
  return {
    left: rect.left,
    top: rect.top,
    width: rect.width,
    height: rect.height,
  };
}

/**
 * Express the pill's rect relative to the overlay it expands in. Both come
 * from `getBoundingClientRect`, so they agree when the page is pinch-zoomed;
 * `window.innerWidth`/`innerHeight` would then describe only the zoomed-in
 * area and send the expansion to the wrong place.
 */
export function pillOriginInFrame(
  origin: PillOrigin,
  frame: Pick<DOMRect, 'left' | 'top'>,
): PillOrigin {
  return {
    ...origin,
    left: origin.left - frame.left,
    top: origin.top - frame.top,
  };
}

/** Centered fallback when a pill transition runs without a measured origin. */
export function fallbackPillOrigin(frame: PillFrame): PillOrigin {
  const width = 160;
  const height = 80;
  return {
    left: Math.max(0, frame.width / 2 - width / 2),
    top: Math.max(0, frame.height / 2 - height / 2),
    width,
    height,
  };
}
