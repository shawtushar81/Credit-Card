'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import Script from 'next/script'
import { useEffect, useRef, useState } from 'react'
import {
  clearAnalyticsConsent,
  CONSENT_CHANGE_EVENT,
  getGaMeasurementId,
  readAnalyticsConsent,
  trackPageView,
  writeAnalyticsConsent,
  type AnalyticsConsentState,
} from '@/lib/analytics'

/**
 * Optional, consent-gated GA4 loader + accessible consent banner.
 *
 * - Renders nothing and loads zero scripts if `NEXT_PUBLIC_GA_MEASUREMENT_ID` is unset.
 * - Does not load `gtag.js` before the visitor clicks "Accept Analytics".
 * - Deduplicates `page_view` events across Next.js client navigations.
 */
export function AnalyticsProvider() {
  const measurementId = getGaMeasurementId()
  const pathname = usePathname()
  const [consent, setConsent] = useState<AnalyticsConsentState>(null)
  const [hydrated, setHydrated] = useState(false)
  const [gtagReady, setGtagReady] = useState(false)
  const lastTrackedPathRef = useRef<string | null>(null)

  useEffect(() => {
    setConsent(readAnalyticsConsent())
    setHydrated(true)

    const onConsentChange = (evt: Event) => {
      const next = (evt as CustomEvent<AnalyticsConsentState>).detail
      setConsent(next ?? readAnalyticsConsent())
      if (next !== 'granted') {
        lastTrackedPathRef.current = null
      }
    }

    window.addEventListener(CONSENT_CHANGE_EVENT, onConsentChange)
    return () => window.removeEventListener(CONSENT_CHANGE_EVENT, onConsentChange)
  }, [])

  // Track unique client-side route views only after consent + gtag initialization
  useEffect(() => {
    if (!measurementId || consent !== 'granted' || !gtagReady) return
    if (!pathname || lastTrackedPathRef.current === pathname) return
    const ok = trackPageView(pathname, document.title)
    if (ok) {
      lastTrackedPathRef.current = pathname
    }
  }, [measurementId, consent, gtagReady, pathname])

  if (!measurementId || !hydrated) return null

  const shouldLoadScript = consent === 'granted'

  return (
    <>
      {shouldLoadScript && (
        <>
          <Script
            id="ga4-src"
            src={`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(measurementId)}`}
            strategy="afterInteractive"
            onLoad={() => {
              window.dataLayer = window.dataLayer || []
              window.gtag = function gtag(...args: unknown[]) {
                window.dataLayer?.push(args)
              }
              window.gtag('js', new Date())
              window.gtag('config', measurementId, {
                anonymize_ip: true,
                send_page_view: false,
              })
              setGtagReady(true)
            }}
          />
        </>
      )}

      {consent === null && (
        <div
          data-nosnippet
          role="region"
          aria-label="Analytics consent"
          className="fixed bottom-4 inset-x-4 z-50 mx-auto max-w-2xl rounded-[2px] border border-[#D9BC80]/50 bg-[#111827] p-4 sm:p-5 text-[#FFFFFF]"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1 text-xs leading-relaxed text-slate-200">
              <p className="font-heading font-bold text-sm text-[#FFFFFF]">Optional Analytics Preference</p>
              <p>
                We use privacy-conscious, non-sensitive analytics only if you accept. We never track PAN, income, exact spending amounts, or card numbers.{' '}
                <Link href="/privacy-policy" className="underline text-[#FFFFFF] font-medium">
                  Privacy Policy
                </Link>
              </p>
            </div>
            <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => writeAnalyticsConsent('denied')}
                className="px-3.5 py-2 rounded-md border border-slate-400 text-xs font-semibold text-[#FFFFFF] hover:bg-[#2F4A3E] cursor-pointer whitespace-nowrap"
              >
                Decline
              </button>
              <button
                type="button"
                onClick={() => writeAnalyticsConsent('granted')}
                className="px-3.5 py-2 rounded-[2px] bg-[#FFFFFF] text-[#111827] hover:bg-[#F4F3EF] text-xs font-bold cursor-pointer whitespace-nowrap"
              >
                Accept Analytics
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}

/** Inline control rendered on /privacy-policy so visitors can review or withdraw consent anytime. */
export function AnalyticsConsentControls() {
  const measurementId = getGaMeasurementId()
  const [consent, setConsent] = useState<AnalyticsConsentState>(null)
  const [hydrated, setHydrated] = useState(false)

  useEffect(() => {
    setConsent(readAnalyticsConsent())
    setHydrated(true)
    const onChange = (evt: Event) => {
      const next = (evt as CustomEvent<AnalyticsConsentState>).detail
      setConsent(next ?? readAnalyticsConsent())
    }
    window.addEventListener(CONSENT_CHANGE_EVENT, onChange)
    return () => window.removeEventListener(CONSENT_CHANGE_EVENT, onChange)
  }, [])

  if (!measurementId) {
    return (
      <div className="border border-[#D9DEE5] rounded-[2px] bg-[#FFFFFF] p-4 text-xs text-[#4B5563]">
        <strong>Current deployment status:</strong> Optional Google Analytics 4 is <strong>not enabled</strong> (no Measurement ID configured). Zero analytics scripts are loaded.
      </div>
    )
  }

  return (
    <div className="border border-[#D9DEE5] rounded-[2px] bg-[#FFFFFF] p-4 space-y-3 text-xs text-[#4B5563]">
      <p>
        <strong>Your current analytics choice:</strong>{' '}
        {!hydrated
          ? 'Checking preference...'
          : consent === 'granted'
            ? 'Accepted (optional GA4 events active)'
            : consent === 'denied'
              ? 'Declined (no analytics scripts loaded)'
              : 'Not yet selected (no analytics scripts loaded)'}
      </p>
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => writeAnalyticsConsent('granted')}
          className="px-3.5 py-2 rounded-[2px] bg-[#111827] text-[#FFFFFF] font-semibold cursor-pointer"
        >
          Accept Analytics
        </button>
        <button
          type="button"
          onClick={() => writeAnalyticsConsent('denied')}
          className="px-3.5 py-2 rounded-[2px] border border-[#111827] bg-[#FFFFFF] text-[#111827] font-semibold cursor-pointer"
        >
          Decline
        </button>
        {consent !== null && (
          <button
            type="button"
            onClick={() => clearAnalyticsConsent()}
            className="px-3 py-2 text-[#111827] underline font-semibold cursor-pointer"
          >
            Reset Choice
          </button>
        )}
      </div>
    </div>
  )
}
