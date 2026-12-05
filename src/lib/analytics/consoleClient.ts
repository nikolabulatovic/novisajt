import type {
  AnalyticsClient,
  AnalyticsProperties,
} from '@/src/lib/analytics/types';

const PREFIX = '[analytics]';

/** What `register` was given this tab, so reads behave like PostHog's. */
const superProperties: AnalyticsProperties = {};

/** Logs every call — local testing without PostHog. */
export const consoleAnalyticsClient: AnalyticsClient = {
  capture(event, properties, options) {
    if (options) {
      console.log(PREFIX, 'capture', event, properties ?? {}, options);
    } else {
      console.log(PREFIX, 'capture', event, properties ?? {});
    }
  },

  register(properties) {
    Object.assign(superProperties, properties);
    console.log(PREFIX, 'register', properties);
  },

  getSuperProperty(name) {
    return superProperties[name];
  },

  setPersonProperties(properties, options) {
    console.log(
      PREFIX,
      options?.once ? 'setPersonPropertiesOnce' : 'setPersonProperties',
      properties,
    );
  },

  ensureSessionRecording() {
    console.log(PREFIX, 'ensureSessionRecording');
  },
};
