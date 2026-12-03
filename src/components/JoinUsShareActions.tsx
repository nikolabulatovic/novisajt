'use client';

import { type ReactNode, useEffect, useRef, useState } from 'react';

import {
  INSTAGRAM_INBOX_URL,
  type ShareChannel,
  isAppSchemeChannel,
  isLinkShareChannel,
  isMobileOs,
  isShareChannel,
  shareHref,
  shareText,
} from '@/src/lib/share';

import {
  FacebookBadge,
  InstagramBadge,
  MessengerBadge,
  TelegramBadge,
  ViberBadge,
  WhatsAppBadge,
} from './ui/SocialBrandBadges';

const COPIED_FEEDBACK_MS = 2000;

/** Non-app actions, kept on their own row under the app icons. */
const isUtilityChannel = (
  channel: ShareChannel,
): channel is 'native' | 'copy' => channel === 'native' || channel === 'copy';

const iconClassName =
  'h-12 w-12 sm:h-14 sm:w-14 object-contain drop-shadow-md transition-transform duration-300 group-hover:scale-110';

/** App icons: three per row on phones, all in one row from `sm` up. */
const actionClassName =
  'group flex w-1/3 cursor-pointer flex-col items-center gap-2 px-1.5 text-center sm:flex-1 sm:px-2.5';

/** Share sheet + copy link: side by side, centred, app-column wide. */
const utilityActionClassName =
  'group flex w-1/3 cursor-pointer flex-col items-center gap-2 px-1.5 text-center sm:w-1/5 sm:px-2.5';

const labelClassName =
  'text-sm sm:text-base font-medium tracking-wide text-gray-200';

/** Neutral round badge for the non-brand actions (share sheet, copy link). */
function GlyphBadge({ children }: { children: ReactNode }) {
  return (
    <span
      aria-hidden
      className="flex h-12 w-12 sm:h-14 sm:w-14 items-center justify-center rounded-full border border-gray-500/50 bg-gray-800/70 text-gray-100 drop-shadow-md transition-transform duration-300 group-hover:scale-110"
    >
      <svg
        viewBox="0 0 24 24"
        className="h-6 w-6 sm:h-7 sm:w-7"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.8}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {children}
      </svg>
    </span>
  );
}

function ChannelIcon({ channel }: { channel: ShareChannel }) {
  switch (channel) {
    case 'whatsapp':
      return <WhatsAppBadge className={iconClassName} />;
    case 'viber':
      return <ViberBadge className={iconClassName} />;
    case 'messenger':
      return <MessengerBadge className={iconClassName} />;
    case 'telegram':
      return <TelegramBadge className={iconClassName} />;
    case 'facebook':
      return <FacebookBadge className={iconClassName} />;
    case 'instagram':
      return <InstagramBadge className={iconClassName} />;
    case 'native':
      return (
        <GlyphBadge>
          <path d="M12 15V3" />
          <path d="m7 8 5-5 5 5" />
          <path d="M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7" />
        </GlyphBadge>
      );
    case 'copy':
      return (
        <GlyphBadge>
          <path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7" />
          <path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7" />
        </GlyphBadge>
      );
  }
}

async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // No async clipboard (e.g. plain-http LAN dev): legacy fallback.
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand('copy');
    textarea.remove();
    return ok;
  }
}

interface JoinUsShareActionsProps {
  /** Locale page to share (sr → `/`, en → `/en`). */
  url: string;
  /** Text sent along with the link. */
  message: string;
  /** Button labels keyed by channel id; JSON order = display order. */
  labels: Record<string, string>;
  /** Shown on the copy (and Instagram) button right after copying. */
  copiedLabel: string;
  /** False while the actions are faded out (keeps them out of tab order). */
  interactive: boolean;
  onShare: (channel: ShareChannel) => void;
}

export default function JoinUsShareActions({
  url,
  message,
  labels,
  copiedLabel,
  interactive,
  onShare,
}: JoinUsShareActionsProps) {
  // Unknown until mount, so server and first client render match.
  const [canNativeShare, setCanNativeShare] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [copiedChannel, setCopiedChannel] = useState<ShareChannel | null>(null);
  const copiedTimer = useRef<number | undefined>(undefined);

  useEffect(() => {
    setCanNativeShare(typeof navigator.share === 'function');
    setIsMobile(
      isMobileOs(
        navigator.userAgent,
        navigator.platform,
        navigator.maxTouchPoints,
      ),
    );
    return () => window.clearTimeout(copiedTimer.current);
  }, []);

  const channels = Object.keys(labels)
    .filter(isShareChannel)
    .filter((channel) => channel !== 'native' || canNativeShare)
    // fb-messenger:// only exists on phones; desktop would need a Facebook App ID.
    .filter((channel) => channel !== 'messenger' || isMobile);

  const copyWithFeedback = async (channel: ShareChannel, text: string) => {
    if (await copyText(text)) {
      setCopiedChannel(channel);
      window.clearTimeout(copiedTimer.current);
      copiedTimer.current = window.setTimeout(
        () => setCopiedChannel(null),
        COPIED_FEEDBACK_MS,
      );
    }
  };

  const handleNativeShare = async () => {
    onShare('native');
    try {
      await navigator.share({ text: message, url });
    } catch {
      // Dismissed share sheet (AbortError) — nothing to do.
    }
  };

  const handleCopy = () => {
    onShare('copy');
    void copyWithFeedback('copy', url);
  };

  // Copy synchronously inside the click (Safari needs the gesture), then let the
  // link open the inbox so the visitor can paste into a DM.
  const handleInstagram = () => {
    onShare('instagram');
    void copyWithFeedback('instagram', shareText(url, message));
  };

  const tabIndex = interactive ? 0 : -1;

  const renderChannel = (channel: ShareChannel) => {
    const label = copiedChannel === channel ? copiedLabel : labels[channel];
    const content = (
      <>
        <ChannelIcon channel={channel} />
        <span className={labelClassName} aria-live="polite">
          {label}
        </span>
      </>
    );

    if (isUtilityChannel(channel)) {
      return (
        <button
          key={channel}
          type="button"
          tabIndex={tabIndex}
          className={utilityActionClassName}
          onClick={channel === 'native' ? handleNativeShare : handleCopy}
        >
          {content}
        </button>
      );
    }

    if (isLinkShareChannel(channel)) {
      // App schemes in a new tab would leave a blank tab behind.
      const opensNewTab = !isAppSchemeChannel(channel);
      return (
        <a
          key={channel}
          href={shareHref(channel, url, message)}
          target={opensNewTab ? '_blank' : undefined}
          rel={opensNewTab ? 'noopener noreferrer' : undefined}
          tabIndex={tabIndex}
          className={actionClassName}
          onClick={() => onShare(channel)}
        >
          {content}
        </a>
      );
    }

    // Only Instagram is left: no share URL, so copy and open the inbox.
    return (
      <a
        key={channel}
        href={INSTAGRAM_INBOX_URL}
        target="_blank"
        rel="noopener noreferrer"
        tabIndex={tabIndex}
        className={actionClassName}
        onClick={handleInstagram}
      >
        {content}
      </a>
    );
  };

  // Apps sit in one row (3/3 on phones); the share sheet and copy link get
  // their own row underneath.
  return (
    <div className="flex flex-col gap-y-7 px-2">
      <div className="flex flex-wrap justify-center gap-y-5">
        {channels
          .filter((channel) => !isUtilityChannel(channel))
          .map(renderChannel)}
      </div>
      <div className="flex flex-wrap justify-center gap-y-5">
        {channels.filter(isUtilityChannel).map(renderChannel)}
      </div>
    </div>
  );
}
