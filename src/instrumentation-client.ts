import * as Sentry from '@sentry/nextjs';

import { SENTRY_INITIAL_SCOPE } from '@/src/lib/buildInfo';

const dsn = process.env.NEXT_PUBLIC_SENTRY_DSN;

Sentry.init({
  dsn,
  enabled: Boolean(dsn),
  initialScope: SENTRY_INITIAL_SCOPE,
  environment: process.env.NODE_ENV,
  // 100% in development, 10% in production
  tracesSampleRate: process.env.NODE_ENV === 'development' ? 1.0 : 0.1,
});

export const onRouterTransitionStart = Sentry.captureRouterTransitionStart;
