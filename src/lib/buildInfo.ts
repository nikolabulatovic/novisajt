/**
 * Which build produced an event. Values are inlined at build time by
 * `next.config.ts`.
 */
export const BUILD_INFO = {
  /** `package.json` version, bumped by hand when the experience changes. */
  app_version: process.env.NEXT_PUBLIC_APP_VERSION ?? 'unknown',
  /** Short git commit of this deploy. */
  build_sha: process.env.NEXT_PUBLIC_BUILD_SHA ?? 'unknown',
  /** `production`, `preview`, `development` (Vercel) or `local`. */
  deploy_env: process.env.NEXT_PUBLIC_DEPLOY_ENV ?? 'local',
} as const;

/**
 * Shared `initialScope` for the client, server and edge Sentry configs.
 * The Sentry release stays one per deploy (so source maps match); the
 * version is a tag for filtering.
 */
export const SENTRY_INITIAL_SCOPE = {
  tags: {
    app_version: BUILD_INFO.app_version,
    deploy_env: BUILD_INFO.deploy_env,
  },
};
