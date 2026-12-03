import { hasLocale } from 'next-intl';

import { routing } from '@/src/i18n/routing';

/**
 * Public origin used in share links and link previews (Open Graph).
 * Change this when the site moves to its own domain.
 */
export const SITE_URL = 'https://novisajt.vercel.app';

/** Shareable home URL for a locale: `/` for the default (sr), `/<locale>` otherwise. */
export function siteUrlForLocale(locale: string): string {
  if (!hasLocale(routing.locales, locale) || locale === routing.defaultLocale) {
    return SITE_URL;
  }
  return `${SITE_URL}/${locale}`;
}
