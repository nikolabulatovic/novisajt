import { withSentryConfig } from '@sentry/nextjs';
import { execSync } from 'node:child_process';

import type { NextConfig } from 'next';
import createNextIntlPlugin from 'next-intl/plugin';

import packageJson from './package.json';

/** Commit being built: Vercel provides it; locally ask git. */
function resolveBuildSha(): string {
  const fromVercel = process.env.VERCEL_GIT_COMMIT_SHA;
  if (fromVercel) return fromVercel.slice(0, 7);
  try {
    // Full SHA sliced, like Vercel's: `--short` can return more than 7.
    return execSync('git rev-parse HEAD', {
      encoding: 'utf8',
      // Quiet when there's no .git (e.g. a Docker context); we fall back below.
      stdio: ['ignore', 'pipe', 'ignore'],
    })
      .trim()
      .slice(0, 7);
  } catch {
    return 'unknown';
  }
}

const nextConfig: NextConfig = {
  // Baked into the client bundle; see src/lib/buildInfo.ts.
  env: {
    NEXT_PUBLIC_APP_VERSION: packageJson.version,
    NEXT_PUBLIC_BUILD_SHA: resolveBuildSha(),
    // `production` | `preview` | `development` on Vercel, `local` elsewhere.
    NEXT_PUBLIC_DEPLOY_ENV: process.env.VERCEL_ENV ?? 'local',
  },
  // Dev only: let phones on the home network load `npm run dev:local`.
  allowedDevOrigins: ['192.168.*.*'],
};
const withNextIntl = createNextIntlPlugin('./src/i18n/request.ts');

export default withSentryConfig(withNextIntl(nextConfig), {
  // Set in CI / Vercel for source-map upload (optional but recommended)
  org: process.env.SENTRY_ORG,
  project: process.env.SENTRY_PROJECT,
  authToken: process.env.SENTRY_AUTH_TOKEN,

  silent: !process.env.CI,
  widenClientFileUpload: true,
  // Route browser events through the Next server to reduce ad-blocker drops
  tunnelRoute: '/monitoring',
});
