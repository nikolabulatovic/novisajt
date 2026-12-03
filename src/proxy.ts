import createMiddleware from 'next-intl/middleware';

import { routing } from '@/src/i18n/routing';

export default createMiddleware(routing);

export const config = {
  // `monitoring` = Sentry tunnelRoute (next.config.ts); must bypass locale routing.
  matcher: '/((?!api|trpc|_next|_vercel|monitoring|.*\\..*).*)',
};
