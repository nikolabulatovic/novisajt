'use client';

interface StageVideoProps {
  src: string;
  /** Accessible name for the player. */
  label: string;
}

/**
 * Click-to-play stage video. `preload="none"` + no poster: nothing downloads or
 * shows until the viewer presses play (the footage is graphic from frame one).
 */
export default function StageVideo({ src, label }: StageVideoProps) {
  return (
    <div className="w-full overflow-hidden rounded-xl bg-black shadow-2xl">
      {/* eslint-disable-next-line jsx-a11y/media-has-caption -- no subtitle track yet; add a <track> once VTT files exist */}
      <video
        src={src}
        aria-label={label}
        controls
        playsInline
        preload="none"
        className="block aspect-video w-full bg-black"
      />
    </div>
  );
}
