/** Share targets offered on the JoinUs share step. */
export type ShareChannel =
  | 'whatsapp'
  | 'viber'
  | 'messenger'
  | 'telegram'
  | 'facebook'
  /** Copies message + link, then opens the Instagram inbox to paste it into a DM. */
  | 'instagram'
  /** The device's own share sheet (`navigator.share`): Signal, Instagram, SMS, … */
  | 'native'
  | 'copy';

/** Channels that open a prefilled share URL. */
export type LinkShareChannel = Extract<
  ShareChannel,
  'whatsapp' | 'viber' | 'messenger' | 'telegram' | 'facebook'
>;

/** App-only schemes: they do nothing without the app, and a new tab would stay blank. */
export type AppSchemeChannel = Extract<ShareChannel, 'viber' | 'messenger'>;

export const SHARE_CHANNELS: readonly ShareChannel[] = [
  'whatsapp',
  'viber',
  'messenger',
  'telegram',
  'facebook',
  'instagram',
  'native',
  'copy',
];

const LINK_SHARE_CHANNELS: readonly ShareChannel[] = [
  'whatsapp',
  'viber',
  'messenger',
  'telegram',
  'facebook',
];

/** Instagram has no share URL: we copy the text and open the DM inbox. */
export const INSTAGRAM_INBOX_URL = 'https://www.instagram.com/direct/inbox/';

export function isShareChannel(id: string): id is ShareChannel {
  return (SHARE_CHANNELS as readonly string[]).includes(id);
}

export function isLinkShareChannel(
  channel: ShareChannel,
): channel is LinkShareChannel {
  return LINK_SHARE_CHANNELS.includes(channel);
}

export function isAppSchemeChannel(
  channel: ShareChannel,
): channel is AppSchemeChannel {
  return channel === 'viber' || channel === 'messenger';
}

/**
 * Tags a share link with the sharer's `utm_campaign`, so the visits it brings
 * count toward the same campaign. No campaign: the URL is left as is.
 */
export function withCampaign(
  url: string,
  campaign: string | undefined,
): string {
  if (!campaign) return url;
  const tagged = new URL(url);
  tagged.searchParams.set('utm_campaign', campaign);
  return tagged.toString();
}

/** Text pasted into chats when there is no prefill URL (Instagram). */
export function shareText(url: string, message: string): string {
  return message ? `${message}\n${url}` : url;
}

/**
 * iOS/iPadOS/Android, where app schemes like `fb-messenger://` can work.
 * iPadOS reports itself as a Mac, so touch support tells them apart.
 */
export function isMobileOs(
  userAgent: string,
  platform: string,
  maxTouchPoints: number,
): boolean {
  return (
    /Android|iPhone|iPad|iPod/i.test(userAgent) ||
    (platform === 'MacIntel' && maxTouchPoints > 1)
  );
}

/**
 * Prefilled share URL for a messenger. Facebook ignores the message and builds
 * its card from the page's Open Graph tags.
 */
export function shareHref(
  channel: LinkShareChannel,
  url: string,
  message: string,
): string {
  const messageWithUrl = encodeURIComponent(`${message}\n${url}`);
  switch (channel) {
    case 'whatsapp':
      return `https://wa.me/?text=${messageWithUrl}`;
    case 'viber':
      // App-only scheme: does nothing where Viber isn't installed.
      return `viber://forward?text=${messageWithUrl}`;
    case 'messenger':
      // App-only scheme (phones). Shares just the link; the card comes from Open Graph tags.
      return `fb-messenger://share?link=${encodeURIComponent(url)}`;
    case 'telegram':
      return `https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(message)}`;
    case 'facebook':
      return `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`;
  }
}
