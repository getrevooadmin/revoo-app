"use client";

import { useEffect, useRef } from 'react';
import posthog from 'posthog-js';
import { isPostHogEnabled } from '@/lib/posthog';
import { useProfileQuery } from '@/hooks/queries/useProfileQuery';

/**
 * Identifies the logged-in staff member in PostHog and groups them by business.
 * Only non-sensitive attributes are sent (no email/name).
 */
export default function PostHogIdentifier() {
  const { profile } = useProfileQuery();
  const identifiedIdRef = useRef<string | null>(null);

  useEffect(() => {
    if (!isPostHogEnabled()) return;

    if (profile) {
      posthog.identify(profile.id, {
        role: profile.custom_role?.name ?? profile.role,
        business_id: profile.business_id,
      });
      if (profile.business_id) {
        posthog.group('business', profile.business_id);
      }
      identifiedIdRef.current = profile.id;
    } else if (identifiedIdRef.current !== null) {
      posthog.reset();
      identifiedIdRef.current = null;
    }
  }, [profile]);

  return null;
}
