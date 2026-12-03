'use client';

import { useLocale } from 'next-intl';

import { useDevNavAccess } from '@/src/hooks/useDevNavAccess';
import { useSkipStoryPacing } from '@/src/hooks/useSkipStoryPacing';
import { useTracking } from '@/src/hooks/useTracking';
import { Link } from '@/src/i18n/navigation';
import { routing } from '@/src/i18n/routing';

type Locale = (typeof routing.locales)[number];

/** Each language in its own name. */
const LANGUAGE_NAMES: Record<Locale, string> = {
  sr: 'Srpski',
  en: 'English',
};

function GlobeIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className="h-4 w-4 sm:h-5 sm:w-5 shrink-0"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18" />
      <path d="M12 3a14 14 0 0 1 0 18a14 14 0 0 1 0-18z" />
    </svg>
  );
}

interface LanguageSwitcherProps {
  /** False once a pill is picked. */
  visible?: boolean;
}

/**
 * Switch to the other language from the first screen (D-022). Story progress
 * lives in page memory, so this only appears where there's nothing to lose.
 */
export default function LanguageSwitcher({
  visible = true,
}: LanguageSwitcherProps) {
  const locale = useLocale() as Locale;
  const target =
    routing.locales.find((candidate) => candidate !== locale) ??
    routing.defaultLocale;
  const showDevNav = useDevNavAccess();
  const skipPacing = useSkipStoryPacing();
  const { trackLanguageSwitched } = useTracking();

  return (
    <div
      className={`fixed z-40 h-12 flex items-center ${
        skipPacing ? '' : 'animate-fade-in-quick'
      }`}
      style={{
        top: 'max(1rem, env(safe-area-inset-top))',
        // Room for the dev stage menu button (`?nav=1`).
        right: showDevNav ? '4.5rem' : 'max(1rem, env(safe-area-inset-right))',
      }}
    >
      <Link
        href="/"
        locale={target}
        lang={target}
        hrefLang={target}
        onClick={() => trackLanguageSwitched(locale, target)}
        tabIndex={visible ? undefined : -1}
        aria-hidden={!visible}
        // High-contrast pill + globe: findable by someone who can't read the page.
        className={`font-ui inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm sm:text-base font-medium tracking-wide text-white bg-gray-800/70 border border-gray-500 shadow-lg shadow-black/40 hover:bg-gray-700/80 hover:border-gray-400 transition-[opacity,background-color,border-color] duration-500 ${
          visible ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
      >
        <GlobeIcon />
        {LANGUAGE_NAMES[target]}
      </Link>
    </div>
  );
}
