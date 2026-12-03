'use client';

import { type SyntheticEvent, useSyncExternalStore } from 'react';

import { VIEWPORT_MD_MIN_PX } from '@/src/lib/viewportDevice';

interface StageVideoProps {
  src: string;
  /** Accessible name for the player. */
  label: string;
}

/** iOS Safari's video-only fullscreen API (iPhone has no `requestFullscreen`). */
type WebkitVideo = HTMLVideoElement & {
  webkitEnterFullscreen?: () => void;
  webkitDisplayingFullscreen?: boolean;
};

/** Touch screen whose shorter side is phone-sized — still a phone in landscape. */
function isPhone(): boolean {
  return (
    window.matchMedia('(pointer: coarse)').matches &&
    Math.min(window.screen.width, window.screen.height) < VIEWPORT_MD_MIN_PX
  );
}

function subscribeToPointer(onChange: () => void) {
  const query = window.matchMedia('(pointer: coarse)');
  query.addEventListener('change', onChange);
  return () => query.removeEventListener('change', onChange);
}

/**
 * Click-to-play stage video. `preload="none"` + no poster: nothing downloads or
 * shows until the viewer presses play (the footage is graphic from frame one).
 *
 * On phones, playback goes fullscreen (D-023): natively on iPhone when
 * `playsInline` is off, via `requestFullscreen` on Android.
 */
export default function StageVideo({ src, label }: StageVideoProps) {
  const phone = useSyncExternalStore(subscribeToPointer, isPhone, () => false);

  const handlePlay = (event: SyntheticEvent<HTMLVideoElement>) => {
    if (!phone) return;
    const video = event.currentTarget as WebkitVideo;
    if (document.fullscreenElement || video.webkitDisplayingFullscreen) return;

    if (typeof video.requestFullscreen === 'function') {
      // Rejected without a recent tap; then it just plays inline.
      video.requestFullscreen().catch(() => {});
      return;
    }
    try {
      video.webkitEnterFullscreen?.();
    } catch {
      // iOS already went fullscreen natively.
    }
  };

  return (
    <div className="w-full overflow-hidden rounded-xl bg-black shadow-2xl">
      {/* eslint-disable-next-line jsx-a11y/media-has-caption -- no subtitle track yet; add a <track> once VTT files exist */}
      <video
        src={src}
        aria-label={label}
        controls
        playsInline={!phone}
        preload="none"
        onPlay={handlePlay}
        className="block aspect-video w-full bg-black"
      />
    </div>
  );
}
