'use client'

import { useEffect, useRef } from 'react'
import { trackEvent, type AnalyticsEventName, type AnalyticsParams } from '@/lib/analytics'

/**
 * Tiny zero-DOM client island that fires a view event (`card_view`, `guide_view`)
 * once per mount so parent App Router pages stay Server Components.
 */
export function TrackView({
  event,
  params,
}: {
  event: Extract<AnalyticsEventName, 'card_view' | 'guide_view'>
  params: AnalyticsParams
}) {
  const firedRef = useRef(false)

  useEffect(() => {
    if (firedRef.current) return
    firedRef.current = true
    trackEvent(event, params)
  }, [event, params])

  return null
}
