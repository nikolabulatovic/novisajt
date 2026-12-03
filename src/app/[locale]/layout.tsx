import type { Metadata, Viewport } from 'next';
import { NextIntlClientProvider, hasLocale } from 'next-intl';
import {
  getMessages,
  getTranslations,
  setRequestLocale,
} from 'next-intl/server';
import { Inter, Literata, Source_Serif_4 } from 'next/font/google';
import { notFound } from 'next/navigation';

import AnalyticsProvider from '@/src/components/AnalyticsProvider';
import { SITE_URL, siteUrlForLocale } from '@/src/constants/site';
import { GpuEffectsProvider } from '@/src/contexts/GpuEffectsContext';
import { routing } from '@/src/i18n/routing';

const literata = Literata({
  variable: '--font-literata',
  subsets: ['latin'],
  weight: '500',
});

const sourceSerif4 = Source_Serif_4({
  variable: '--font-source-serif',
  subsets: ['latin'],
});

const inter = Inter({
  variable: '--font-inter',
  subsets: ['latin'],
});

type LocaleLayoutProps = Readonly<{
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}>;

/** 1200×630 JPG, kept small: WhatsApp drops preview images over ~300 KB. */
const OG_IMAGE = { url: '/og-image.jpg', width: 1200, height: 630 } as const;

const OG_LOCALES: Record<string, string> = { sr: 'sr_RS', en: 'en_US' };

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'metadata' });
  const title = t('title');
  const description = t('description');
  const url = siteUrlForLocale(locale);

  return {
    metadataBase: new URL(SITE_URL),
    title,
    description,
    alternates: {
      canonical: url,
      languages: Object.fromEntries(
        routing.locales.map((l) => [l, siteUrlForLocale(l)]),
      ),
    },
    // Link previews in WhatsApp, Viber, Telegram, Facebook, …
    openGraph: {
      type: 'website',
      url,
      siteName: title,
      title,
      description,
      locale: OG_LOCALES[locale] ?? OG_LOCALES[routing.defaultLocale],
      images: [{ ...OG_IMAGE, alt: t('ogImageAlt') }],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [OG_IMAGE.url],
    },
  };
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
};

export default async function LocaleLayout({
  children,
  params,
}: LocaleLayoutProps) {
  const { locale } = await params;

  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  setRequestLocale(locale);
  const messages = await getMessages();

  return (
    <html lang={locale}>
      <body
        className={`${literata.variable} ${sourceSerif4.variable} ${inter.variable} antialiased`}
      >
        <AnalyticsProvider locale={locale}>
          <NextIntlClientProvider messages={messages}>
            <GpuEffectsProvider>{children}</GpuEffectsProvider>
          </NextIntlClientProvider>
        </AnalyticsProvider>
      </body>
    </html>
  );
}
