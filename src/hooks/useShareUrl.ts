import { useEffect, useState } from 'react';

import { siteUrlForLocale } from '@/src/constants/site';
import { useAnalytics } from '@/src/lib/analytics';
import { withCampaign } from '@/src/lib/share';
import { registeredCampaign } from '@/src/lib/tracking';

/** Locale home URL to share, carrying the visitor's `utm_campaign` if they have one. */
export function useShareUrl(locale: string): string {
  const analytics = useAnalytics();
  // Read after mount: the campaign lives in browser storage the server can't see.
  const [campaign, setCampaign] = useState<string>();

  useEffect(() => {
    setCampaign(registeredCampaign(analytics));
  }, [analytics]);

  return withCampaign(siteUrlForLocale(locale), campaign);
}
