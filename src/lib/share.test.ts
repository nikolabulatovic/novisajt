import { describe, expect, it } from 'vitest';

import {
  isAppSchemeChannel,
  isLinkShareChannel,
  isMobileOs,
  isShareChannel,
  shareHref,
  shareText,
  withCampaign,
} from './share';

const url = 'https://novisajt.vercel.app/en';
const message = 'This mattered to me & you?';

describe('shareHref', () => {
  it('puts message and URL into the WhatsApp text', () => {
    expect(shareHref('whatsapp', url, message)).toBe(
      `https://wa.me/?text=${encodeURIComponent(`${message}\n${url}`)}`,
    );
  });

  it('uses the Viber forward scheme with message and URL', () => {
    expect(shareHref('viber', url, message)).toBe(
      `viber://forward?text=${encodeURIComponent(`${message}\n${url}`)}`,
    );
  });

  it('passes URL and message separately to Telegram', () => {
    const href = new URL(shareHref('telegram', url, message));
    expect(href.origin + href.pathname).toBe('https://t.me/share/url');
    expect(href.searchParams.get('url')).toBe(url);
    expect(href.searchParams.get('text')).toBe(message);
  });

  it('shares only the URL to Facebook', () => {
    const href = new URL(shareHref('facebook', url, message));
    expect(href.searchParams.get('u')).toBe(url);
    expect(href.searchParams.has('text')).toBe(false);
  });
  it('shares only the URL through the Messenger app scheme', () => {
    expect(shareHref('messenger', url, message)).toBe(
      `fb-messenger://share?link=${encodeURIComponent(url)}`,
    );
  });
});

describe('channel kinds', () => {
  it('treats Instagram, native and copy as non-link channels', () => {
    expect(isLinkShareChannel('instagram')).toBe(false);
    expect(isLinkShareChannel('native')).toBe(false);
    expect(isLinkShareChannel('copy')).toBe(false);
    expect(isLinkShareChannel('messenger')).toBe(true);
  });

  it('marks Viber and Messenger as app schemes', () => {
    expect(isAppSchemeChannel('viber')).toBe(true);
    expect(isAppSchemeChannel('messenger')).toBe(true);
    expect(isAppSchemeChannel('whatsapp')).toBe(false);
  });
});

describe('withCampaign', () => {
  it('leaves the URL alone without a campaign', () => {
    expect(withCampaign(url, undefined)).toBe(url);
    expect(withCampaign(url, '')).toBe(url);
  });

  it('adds utm_campaign to locale and root URLs', () => {
    expect(withCampaign(url, 'spring_ig')).toBe(
      'https://novisajt.vercel.app/en?utm_campaign=spring_ig',
    );
    expect(withCampaign('https://novisajt.vercel.app', 'spring_ig')).toBe(
      'https://novisajt.vercel.app/?utm_campaign=spring_ig',
    );
  });

  it('encodes the campaign value', () => {
    const tagged = new URL(withCampaign(url, 'a&b c'));
    expect(tagged.searchParams.get('utm_campaign')).toBe('a&b c');
    expect(tagged.searchParams.size).toBe(1);
  });
});

describe('shareText', () => {
  it('puts the message above the URL, or just the URL', () => {
    expect(shareText(url, message)).toBe(`${message}\n${url}`);
    expect(shareText(url, '')).toBe(url);
  });
});

describe('isMobileOs', () => {
  it('detects phones and iPadOS, not desktops', () => {
    expect(isMobileOs('Mozilla/5.0 (Linux; Android 10)', 'Linux', 5)).toBe(
      true,
    );
    expect(
      isMobileOs('Mozilla/5.0 (iPhone; CPU iPhone OS 17_0)', 'iPhone', 5),
    ).toBe(true);
    expect(isMobileOs('Mozilla/5.0 (Macintosh)', 'MacIntel', 5)).toBe(true);
    expect(isMobileOs('Mozilla/5.0 (Macintosh)', 'MacIntel', 0)).toBe(false);
    expect(isMobileOs('Mozilla/5.0 (Windows NT 10.0)', 'Win32', 0)).toBe(false);
  });
});

describe('isShareChannel', () => {
  it('accepts known channels and rejects others', () => {
    expect(isShareChannel('copy')).toBe(true);
    expect(isShareChannel('signal')).toBe(false);
  });
});
